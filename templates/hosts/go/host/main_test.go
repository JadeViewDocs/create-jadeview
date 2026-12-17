package main

import (
	"encoding/json"
	"testing"
)

func TestEcho(t *testing.T) {
	good := echo(0, `{"message":" hello "}`)
	var reply map[string]any
	if err := json.Unmarshal([]byte(good), &reply); err != nil || reply["message"] != "hello" {
		t.Fatalf("expected the normalized message, got %q", good)
	}
	bad := echo(0, `{"message":"  "}`)
	if err := json.Unmarshal([]byte(bad), &reply); err != nil || reply["ok"] != false {
		t.Fatalf("expected an error envelope, got %q", bad)
	}
}
