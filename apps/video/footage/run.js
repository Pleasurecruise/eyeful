window.RUN = {
  "done": 204.19,
  "agents": [
    {
      "role": "planner",
      "start": 0.96,
      "end": 9.96
    },
    {
      "role": "expert correctness",
      "start": 10.33,
      "end": 111.33
    },
    {
      "role": "expert skeptic",
      "start": 10.15,
      "end": 117.15
    },
    {
      "role": "repro",
      "start": 117.47,
      "end": 142.47
    },
    {
      "role": "fix",
      "start": 145.73,
      "end": 161.73
    },
    {
      "role": "repro",
      "start": 117.92,
      "end": 167.92
    },
    {
      "role": "fix",
      "start": 171.21,
      "end": 203.21
    }
  ],
  "commands": [
    {
      "t": 0.54,
      "ok": true
    },
    {
      "t": 142.92,
      "ok": false
    },
    {
      "t": 143.31,
      "ok": false
    },
    {
      "t": 143.69,
      "ok": false
    },
    {
      "t": 144.07,
      "ok": false
    },
    {
      "t": 144.45,
      "ok": false
    },
    {
      "t": 144.86,
      "ok": true
    },
    {
      "t": 162.21,
      "ok": true
    },
    {
      "t": 162.72,
      "ok": true
    },
    {
      "t": 168.31,
      "ok": false
    },
    {
      "t": 168.69,
      "ok": false
    },
    {
      "t": 169.06,
      "ok": false
    },
    {
      "t": 169.44,
      "ok": false
    },
    {
      "t": 169.8,
      "ok": false
    },
    {
      "t": 170.23,
      "ok": true
    },
    {
      "t": 203.66,
      "ok": true
    },
    {
      "t": 204.15,
      "ok": true
    }
  ],
  "suite": {
    "tests": [
      "test_change_level",
      "test_with_statement",
      "test_log_access",
      "test_messages",
      "test_record_tuples",
      "test_unicode",
      "test_clear",
      "test_caplog_captures_for_all_stages",
      "test_fixture_help",
      "test_change_level_undo",
      "test_change_level_undos_handler_level",
      "test_ini_controls_global_log_level",
      "test_caplog_can_override_global_log_level",
      "test_caplog_captures_despite_exception",
      "test_log_report_captures_according_to_config_option_upon_failure"
    ],
    "ok": true
  },
  "reproductions": [
    {
      "t": 144.49,
      "test": "testing/logging/test_caplog_clear_updates_get_records.py::test_clear_updates_get_records",
      "runs": "[FAILED FAILED FAILED FAILED FAILED]"
    },
    {
      "t": 169.84,
      "test": "testing/logging/test_handler_clear.py::test_caplog_handler_clear_remains",
      "runs": "[FAILED FAILED FAILED FAILED FAILED]"
    }
  ],
  "jev": 117.36,
  "summary": [
    "### 🔎 2 findings reproduced, for the author to confirm\n\nOutcome `complete`, 3 findings: 2 reproduced by a test (0 can block), 1 to review, 0 disputed.\n\n| Severity | Label | File:Line | Finding |\n| --- | --- | --- | --- |\n| 🟠 warning | question | `src/_pytest/logging.py:348` | Removing LogCaptureHandler.clear() makes caplog.handler.clear() raise AttributeError without deprecation |\n| 🟠 warning | question | `src/_pytest/logging.py:443` | caplog.clear() no longer clears the per-phase lists returned by caplog.get_records() |\n\n#### Not posted (1)\n",
    "<details><summary>🟡 note · nitpick · <code>src/_pytest/logging.py:43</code> Stray extra blank line inserted after the TYPE_CHECKING import guard</summary>\n\n<details><summary>Why this was flagged</summary>\n\nThe added blank line leaves two empty lines between the `if TYPE_CHECKING: ... else: ...` block and the module-level `DEFAULT_LOG_FORMAT` constant. It changes nothing functionally and only adds noise to the diff; drop it.\n\nNot executed; the evidence is inspection. Reported by correctness.\n\n</details>\n\n</details>\n"
  ],
  "notes": [
    {
      "Path": "src/_pytest/logging.py",
      "Line": 348,
      "Body": "question (non-blocking, correctness): Removing LogCaptureHandler.clear() makes caplog.handler.clear() raise AttributeError without deprecation\n\nThe deletion at this hunk removes the only `clear()` method on `LogCaptureHandler`, a class users reach through the documented public property `caplog.handler` (`:rtype: LogCaptureHandler`). On the base commit `caplog.handler.clear()` was a valid call; on the change it raises `AttributeError`. Neither the commit message ('Rework src/_pytest/logging.py') nor the change announces this removal or leaves a deprecated alias, and third-party pytest plugins/tests that hold `caplog.handler` can rely on it. Either keep `clear()` as a thin deprecated alias for `reset()` or announce the removal.\n\nA test `def test(caplog): caplog.handler.clear()` passes on the base commit and raises `AttributeError: 'LogCaptureHandler' object has no attribute 'clear'` on the change.\n\neyeful saw this test fail on the change and pass on the base commit:\n\n`testing/logging/test_handler_clear.py`\n\n```\nimport logging\n\nlogger = logging.getLogger(__name__)\n\n\ndef test_caplog_handler_clear_remains(caplog):\n    caplog.set_level(logging.INFO)\n    logger.info(\"before clear\")\n    assert len(caplog.records) == 1\n\n    clear = getattr(caplog.handler, \"clear\", None)\n    assert clear is not None, \"caplog.handler.clear() was removed\"\n    clear()\n\n    assert caplog.records == []\n    assert caplog.text == \"\"\n```\n\n\n```suggestion\n    def reset(self) -> None:\n        self.records = []\n        self.stream = StringIO()\n\n    def clear(self) -> None:\n        self.records.clear()\n        self.stream = StringIO()\n\n    def handleError(self, record: logging.LogRecord) -> None:\n```\n"
    },
    {
      "Path": "src/_pytest/logging.py",
      "Line": 443,
      "Body": "question (non-blocking, correctness): caplog.clear() no longer clears the per-phase lists returned by caplog.get_records()\n\n`LogCaptureFixture.clear()` now delegates to `LogCaptureHandler.reset()`, which rebinds `self.records = []` instead of mutating the existing list. `_runtest_for` (line 699) stores `caplog_handler.records` in `item.stash[caplog_records_key][when]` at the start of each phase, so `caplog.get_records(when)` returns that old list object. On the base commit `handler.clear()` called `self.records.clear()`, which emptied that same stashed list in place. Now, after `caplog.clear()`, the stashed per-phase list keeps the pre-clear records and no longer receives records logged afterwards, so `get_records('call')` returns stale data. This contradicts the `clear()` docstring ('Reset the list of log records and the captured log text') and the stated intent of a no-behavior-change consolidation. Fix by making `reset()` clear in place (`self.records.clear()`) or by clearing the stash entry in `clear()` as well.\n\nIn a test using the caplog fixture: `caplog.set_level(logging.INFO); logger.info('before'); caplog.clear(); logger.info('after'); assert [r.message for r in caplog.get_records('call')] == ['after']`. On the change the assertion fails because `caplog.get_records('call')` returns `['before']` (stale list, missing the post-clear record); on the base commit it returns `['after']`. A related manifestation: `recs = caplog.records; caplog.clear(); assert recs == []` is False on the change but True on the base.\n\neyeful saw this test fail on the change and pass on the base commit:\n\n`testing/logging/test_caplog_clear_updates_get_records.py`\n\n```\nimport logging\n\n\nlogger = logging.getLogger(__name__)\n\n\ndef test_clear_updates_get_records(caplog):\n    caplog.set_level(logging.INFO)\n    logger.info(\"before\")\n    caplog.clear()\n    logger.info(\"after\")\n    assert [r.message for r in caplog.get_records(\"call\")] == [\n        \"after\"\n    ], \"caplog.get_records('call') kept stale records after caplog.clear()\"\n```\n"
    }
  ],
  "diff": "diff --git a/src/_pytest/logging.py b/src/_pytest/logging.py\nindex 2eb69fdbf..a4f4214b1 100644\n--- a/src/_pytest/logging.py\n+++ b/src/_pytest/logging.py\n@@ -40,6 +40,7 @@ if TYPE_CHECKING:\n else:\n     logging_StreamHandler = logging.StreamHandler\n \n+\n DEFAULT_LOG_FORMAT = \"%(levelname)-8s %(name)s:%(filename)s:%(lineno)d %(message)s\"\n DEFAULT_LOG_DATE_FORMAT = \"%H:%M:%S\"\n _ANSI_ESCAPE_SEQ = re.compile(r\"\\x1b\\[[\\d;]+m\")\n@@ -344,10 +345,6 @@ class LogCaptureHandler(logging_StreamHandler):\n         self.records = []\n         self.stream = StringIO()\n \n-    def clear(self) -> None:\n-        self.records.clear()\n-        self.stream = StringIO()\n-\n     def handleError(self, record: logging.LogRecord) -> None:\n         if logging.raiseExceptions:\n             # Fail the test if the log message is bad (emit failed).\n@@ -443,7 +440,7 @@ class LogCaptureFixture:\n \n     def clear(self) -> None:\n         \"\"\"Reset the list of log records and the captured log text.\"\"\"\n-        self.handler.clear()\n+        self.handler.reset()\n \n     def set_level(self, level: Union[int, str], logger: Optional[str] = None) -> None:\n         \"\"\"Set the level of a logger for the duration of a test.\n"
};
