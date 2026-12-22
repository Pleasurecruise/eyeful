package main

import (
	"encoding/json"
	"fmt"
	"io"
	"os"

	"github.com/Pleasurecruise/eyeful/workflow"
	"github.com/Pleasurecruise/eyeful/workflow/report"
)

type comment struct {
	Summary []string      `json:"summary"`
	Notes   []report.Note `json:"notes"`
}

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() error {
	data, err := io.ReadAll(os.Stdin)
	if err != nil {
		return fmt.Errorf("read the result: %w", err)
	}
	var result workflow.Result
	if err := json.Unmarshal(data, &result); err != nil {
		return fmt.Errorf("decode the result: %w", err)
	}
	summary, err := report.Summary(result)
	if err != nil {
		return fmt.Errorf("summary: %w", err)
	}
	notes, err := report.Notes(result)
	if err != nil {
		return fmt.Errorf("notes: %w", err)
	}
	if err := json.NewEncoder(os.Stdout).Encode(comment{Summary: summary, Notes: notes}); err != nil {
		return fmt.Errorf("write the comment: %w", err)
	}
	return nil
}
