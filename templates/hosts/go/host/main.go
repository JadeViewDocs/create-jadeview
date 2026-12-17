package main

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	jadeview "github.com/luoxueyousheng/JadeViewGo/v3"
)

const devOrigin = "http://127.0.0.1:5173"
const appName = "{{PROJECT}}"

func encode(fields map[string]any) string {
	response, _ := json.Marshal(fields) // This sample only passes strings and booleans.
	return string(response)
}

func echo(_ uint32, data string) string {
	var payload struct{ Message string }
	err := json.Unmarshal([]byte(data), &payload)
	text := strings.TrimSpace(payload.Message)
	if err != nil || text == "" {
		return encode(map[string]any{"ok": false, "error": "Enter a message before sending."})
	}
	if len([]rune(text)) > 400 {
		return encode(map[string]any{"ok": false, "error": "Messages must be 400 characters or fewer."})
	}
	return encode(map[string]any{"message": text})
}

func nativeError(operation string) error {
	_, message := jadeview.LastError()
	return fmt.Errorf("%s: %s", operation, message)
}

func entrypoint(dev bool, dist string) (string, string, error) {
	if dev {
		return devOrigin + "/", devOrigin, nil
	}
	raw, ok := jadeview.SetProtocolServicePath(dist, false)
	if !ok {
		return "", "", nativeError("Mount the frontend")
	}
	base, err := url.Parse(raw)
	if err != nil || base.Scheme != "jade" || base.Hostname() == "" {
		return "", "", errors.New("expected a JadeView protocol address")
	}
	name := base.Hostname()
	return base.JoinPath("index.html").String(), "jade://" + name + ",https://jade." + name, nil
}

func run(dev bool) error {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()

	dist, err := filepath.Abs("../web/dist")
	if err != nil {
		return err
	}
	if !dev {
		if _, err := os.Stat(filepath.Join(dist, "index.html")); err != nil {
			return errors.New("build the frontend with npm run build first")
		}
	}
	profile, err := filepath.Abs("../.jadeview/go")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(profile, 0o700); err != nil {
		return err
	}
	if err := jadeview.Preload(); err != nil {
		return err
	}
	ready := make(chan string, 1)
	if _, ok := jadeview.On(jadeview.EventAppReady, func(_ uint32, data string) string {
		select {
		case ready <- data:
		default:
		}
		return ""
	}); !ok {
		return nativeError("Subscribe to app-ready")
	}
	if !jadeview.Init(dev, "", profile, appName, "starter."+appName, false) {
		return nativeError("Initialize JadeView")
	}
	defer jadeview.ExitWait(5000)
	select {
	case data := <-ready:
		var event struct{ OK bool }
		if err := json.Unmarshal([]byte(data), &event); err != nil || !event.OK {
			return errors.New("JadeView reported an initialization error: " + data)
		}
	case <-time.After(20 * time.Second):
		return errors.New("timed out waiting for JadeView to initialize")
	}

	if !jadeview.RegisterIPCHandler("echo", echo) {
		return nativeError("Register echo")
	}
	if _, ok := jadeview.On(jadeview.EventWindowAllClosed, func(uint32, string) string {
		jadeview.Exit()
		return ""
	}); !ok {
		return nativeError("Subscribe to window-close")
	}
	entry, origins, err := entrypoint(dev, dist)
	if err != nil {
		return err
	}
	options := jadeview.WindowOptions{
		Title: appName, Width: 980, Height: 660, MinWidth: 285, MinHeight: 360,
		Resizable: true, Maximizable: true, Minimizable: true, Focus: true,
	}
	settings := jadeview.WebViewSettings{IPCAllowedOrigins: origins}
	if jadeview.CreateWindow(entry, 0, &options, &settings) == 0 {
		return nativeError("Create the JadeView window")
	}
	jadeview.RunMessageLoop()
	return nil
}

func main() {
	dev := flag.Bool("dev", false, "use the local Vite server at 127.0.0.1:5173")
	flag.Parse()
	if flag.NArg() != 0 {
		flag.Usage()
		os.Exit(2)
	}
	if err := run(*dev); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
