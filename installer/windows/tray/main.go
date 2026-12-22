// Upstage Prompter tray app for Windows.
//
// It runs the Prompter server in the background with no console window,
// and puts an icon in the notification area (by the clock) to open the
// server page, copy the iPad address, start with Windows, restart or stop.
//
//	UpstagePrompter.exe          start (or, if already running, open the server page)
//	UpstagePrompter.exe --stop   stop the server and the tray icon
//	UpstagePrompter.exe --quiet  start without opening the server page
package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
	"unsafe"

	"fyne.io/systray"
	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
)

//go:embed icon.ico
var iconData []byte

const (
	appName   = "Upstage Prompter"
	runKey    = `Software\Microsoft\Windows\CurrentVersion\Run`
	runValue  = "Upstage Prompter"
	mutexName = `Local\UpstagePrompterTray`
)

var (
	exeDir   string
	dataDir  string
	logFile  *os.File
	mu       sync.Mutex
	child    *exec.Cmd
	job      windows.Handle
	quitting bool
	info     serverInfo
	restarts []time.Time

	mStatus, mOpen, mPrompter, mCopy, mStartup, mRestart, mQuit *systray.MenuItem
)

type serverInfo struct {
	PID       int      `json:"pid"`
	HTTPPort  int      `json:"httpPort"`
	MQTTPort  int      `json:"mqttPort"`
	Addresses []string `json:"addresses"`
	Prompter  string   `json:"prompter"`
	Notes     []string `json:"notes"`
}

type trayControl struct {
	Port  int    `json:"port"`
	Token string `json:"token"`
	PID   int    `json:"pid"`
}

func main() {
	exe, _ := os.Executable()
	exeDir = filepath.Dir(exe)
	dataDir = filepath.Join(os.Getenv("LOCALAPPDATA"), "Upstage Systems", "Prompter")
	_ = os.MkdirAll(dataDir, 0o755)

	stop := hasArg("--stop")
	quiet := hasArg("--quiet")

	name, _ := windows.UTF16PtrFromString(mutexName)
	h, err := windows.CreateMutex(nil, false, name)
	already := err == windows.ERROR_ALREADY_EXISTS
	if stop {
		if already {
			callTray("quit")
		}
		if h != 0 {
			windows.CloseHandle(h)
		}
		return
	}
	if already {
		// Already running: show the server page instead of a second copy.
		callTray("show")
		return
	}

	logFile, _ = os.OpenFile(filepath.Join(dataDir, "server.log"), os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o644)
	startControl()
	systray.Run(func() { onReady(!quiet) }, onExit)
}

func hasArg(a string) bool {
	for _, x := range os.Args[1:] {
		if strings.EqualFold(x, a) {
			return true
		}
	}
	return false
}

/* ---------- a tiny local control line, so --stop and a second start can reach us ---------- */

func controlFile() string { return filepath.Join(dataDir, "tray.json") }

func startControl() {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return
	}
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	token := hex.EncodeToString(b)
	c := trayControl{Port: l.Addr().(*net.TCPAddr).Port, Token: token, PID: os.Getpid()}
	data, _ := json.Marshal(c)
	_ = os.WriteFile(controlFile(), data, 0o600)
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("token") != token {
			http.Error(w, "no", http.StatusForbidden)
			return
		}
		switch strings.Trim(r.URL.Path, "/") {
		case "quit":
			fmt.Fprint(w, "ok")
			go systray.Quit()
		case "show":
			fmt.Fprint(w, "ok")
			go openServerPage()
		default:
			http.NotFound(w, r)
		}
	})
	go http.Serve(l, mux)
}

func callTray(what string) {
	data, err := os.ReadFile(controlFile())
	if err != nil {
		return
	}
	var c trayControl
	if json.Unmarshal(data, &c) != nil || c.Port == 0 {
		return
	}
	cl := http.Client{Timeout: 5 * time.Second}
	resp, err := cl.Get(fmt.Sprintf("http://127.0.0.1:%d/%s?token=%s", c.Port, what, c.Token))
	if err == nil {
		resp.Body.Close()
	}
	if what == "quit" {
		// Wait for the tray to close so a following start doesn't race it.
		for i := 0; i < 50; i++ {
			if p, err := windows.OpenProcess(windows.SYNCHRONIZE, false, uint32(c.PID)); err == nil {
				ev, _ := windows.WaitForSingleObject(p, 100)
				windows.CloseHandle(p)
				if ev == windows.WAIT_OBJECT_0 {
					return
				}
			} else {
				return
			}
		}
	}
}

/* ---------- tray menu ---------- */

func onReady(openPage bool) {
	systray.SetIcon(iconData)
	systray.SetTitle(appName)
	systray.SetTooltip(appName + ": starting")

	mStatus = systray.AddMenuItem("Starting the Prompter server…", "")
	mStatus.Disable()
	systray.AddSeparator()
	mOpen = systray.AddMenuItem("Open server page (iPad address and QR code)", "")
	mPrompter = systray.AddMenuItem("Open the prompter on this computer", "")
	mCopy = systray.AddMenuItem("Copy the iPad address", "")
	systray.AddSeparator()
	mStartup = systray.AddMenuItemCheckbox("Start when I sign in to Windows", "", startupOn())
	mRestart = systray.AddMenuItem("Restart the server", "")
	mQuit = systray.AddMenuItem("Stop the server and quit", "")

	systray.SetOnTapped(openServerPage) // click on the icon

	go func() {
		for {
			select {
			case <-mOpen.ClickedCh:
				openServerPage()
			case <-mPrompter.ClickedCh:
				if info.HTTPPort > 0 {
					openURL(fmt.Sprintf("http://localhost:%d/prompter.html", info.HTTPPort))
				}
			case <-mCopy.ClickedCh:
				if info.Prompter != "" {
					copyText(info.Prompter)
				}
			case <-mStartup.ClickedCh:
				setStartup(!startupOn())
				if startupOn() {
					mStartup.Check()
				} else {
					mStartup.Uncheck()
				}
			case <-mRestart.ClickedCh:
				stopServer()
				restarts = nil
				startServer()
			case <-mQuit.ClickedCh:
				systray.Quit()
				return
			}
		}
	}()

	startServer()
	go func() {
		if waitForServer(20 * time.Second) {
			if openPage {
				openServerPage()
			}
		}
	}()
}

func onExit() {
	mu.Lock()
	quitting = true
	mu.Unlock()
	stopServer()
	_ = os.Remove(controlFile())
	if logFile != nil {
		logFile.Close()
	}
}

/* ---------- the server process ---------- */

func nodePath() string {
	p := filepath.Join(exeDir, "runtime", "node.exe")
	if _, err := os.Stat(p); err == nil {
		return p
	}
	return "node.exe" // fall back to a Node.js installed on this computer
}

func startServer() {
	mu.Lock()
	defer mu.Unlock()
	if child != nil {
		return
	}
	_ = os.Remove(filepath.Join(dataDir, "server.json"))
	info = serverInfo{}
	script := filepath.Join(exeDir, "app", "server", "prompter-server.js")
	cmd := exec.Command(nodePath(), script, "--root", filepath.Join(exeDir, "app"))
	cmd.Dir = filepath.Join(exeDir, "app")
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000} // CREATE_NO_WINDOW
	if logFile != nil {
		cmd.Stdout = logFile
		cmd.Stderr = logFile
	}
	if err := cmd.Start(); err != nil {
		setStatus("Could not start the server: " + err.Error())
		return
	}
	attachToJob(cmd.Process.Pid)
	child = cmd
	setStatus("Starting the Prompter server…")
	go func(c *exec.Cmd) {
		_ = c.Wait()
		mu.Lock()
		wasCurrent := child == c
		if wasCurrent {
			child = nil
		}
		q := quitting
		mu.Unlock()
		if !wasCurrent || q {
			return
		}
		// It stopped by itself: start it again, but not in a tight loop.
		now := time.Now()
		var recent []time.Time
		for _, t := range restarts {
			if now.Sub(t) < time.Minute {
				recent = append(recent, t)
			}
		}
		restarts = append(recent, now)
		if len(restarts) > 4 {
			setStatus("The server stopped. Choose Restart the server to try again.")
			systray.SetTooltip(appName + ": stopped")
			return
		}
		time.Sleep(2 * time.Second)
		startServer()
		go waitForServer(20 * time.Second)
	}(cmd)
}

func stopServer() {
	mu.Lock()
	c := child
	child = nil
	mu.Unlock()
	if c != nil && c.Process != nil {
		_ = c.Process.Kill()
	}
	setStatus("Server stopped")
}

// Put the server in a job object, so Windows closes it if the tray app ends
// in any way, even from Task Manager.
func attachToJob(pid int) {
	if job == 0 {
		j, err := windows.CreateJobObject(nil, nil)
		if err != nil {
			return
		}
		lim := windows.JOBOBJECT_EXTENDED_LIMIT_INFORMATION{}
		lim.BasicLimitInformation.LimitFlags = windows.JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
		_, err = windows.SetInformationJobObject(j, windows.JobObjectExtendedLimitInformation, uintptr(unsafe.Pointer(&lim)), uint32(unsafe.Sizeof(lim)))
		if err != nil {
			windows.CloseHandle(j)
			return
		}
		job = j
	}
	p, err := windows.OpenProcess(windows.PROCESS_SET_QUOTA|windows.PROCESS_TERMINATE, false, uint32(pid))
	if err != nil {
		return
	}
	_ = windows.AssignProcessToJobObject(job, p)
	windows.CloseHandle(p)
}

func waitForServer(limit time.Duration) bool {
	deadline := time.Now().Add(limit)
	for time.Now().Before(deadline) {
		data, err := os.ReadFile(filepath.Join(dataDir, "server.json"))
		if err == nil {
			var si serverInfo
			if json.Unmarshal(data, &si) == nil && si.HTTPPort > 0 {
				info = si
				host := "this computer"
				if len(si.Addresses) > 0 {
					host = si.Addresses[0]
				}
				msg := fmt.Sprintf("Running on %s, port %d", host, si.HTTPPort)
				if si.MQTTPort > 0 {
					msg += fmt.Sprintf(" (MQTT %d)", si.MQTTPort)
				}
				setStatus(msg)
				systray.SetTooltip(appName + ": " + si.Prompter)
				return true
			}
		}
		time.Sleep(300 * time.Millisecond)
	}
	setStatus("The server didn't start. See server.log in " + dataDir)
	return false
}

func setStatus(s string) {
	if mStatus != nil {
		mStatus.SetTitle(s)
	}
}

func openServerPage() {
	if info.HTTPPort == 0 {
		waitForServer(10 * time.Second)
	}
	if info.HTTPPort > 0 {
		openURL(fmt.Sprintf("http://localhost:%d/server", info.HTTPPort))
	}
}

func openURL(u string) {
	c := exec.Command("rundll32", "url.dll,FileProtocolHandler", u)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	_ = c.Start()
}

func copyText(t string) {
	c := exec.Command("clip")
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	c.Stdin = strings.NewReader(t)
	_ = c.Run()
}

/* ---------- start with Windows ---------- */

func startupOn() bool {
	k, err := registry.OpenKey(registry.CURRENT_USER, runKey, registry.QUERY_VALUE)
	if err != nil {
		return false
	}
	defer k.Close()
	_, _, err = k.GetStringValue(runValue)
	return err == nil
}

func setStartup(on bool) {
	k, _, err := registry.CreateKey(registry.CURRENT_USER, runKey, registry.SET_VALUE)
	if err != nil {
		return
	}
	defer k.Close()
	if on {
		exe, _ := os.Executable()
		_ = k.SetStringValue(runValue, `"`+exe+`" --quiet`)
	} else {
		_ = k.DeleteValue(runValue)
	}
}
