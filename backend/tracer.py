import sys
import types
from typing import Any, Dict, List

def get_js_type(value: Any) -> str:
    if isinstance(value, bool):
        return "boolean"
    elif isinstance(value, (int, float)):
        return "number"
    elif isinstance(value, str):
        return "string"
    elif isinstance(value, list):
        return "array"
    elif isinstance(value, dict):
        return "object"
    return "unknown"

def make_serializable(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [make_serializable(v) for v in value]
    if isinstance(value, dict):
        return {str(k): make_serializable(v) for k, v in value.items()}
    # Fallback to string representation for functions, classes, etc.
    return repr(value)

def is_interesting_variable(key: str, value: Any) -> bool:
    """Filter out variables that are not useful to track (builtins, functions, modules)."""
    if key.startswith('__'):
        return False
    # Skip functions, classes, modules — they're not data variables
    if callable(value) and not isinstance(value, (bool, int, float, str, list, dict, type(None))):
        return False
    if isinstance(value, types.ModuleType):
        return False
    return True

class CodeTracer:
    def __init__(self, code: str):
        self.code = code
        self.lines = code.split("\n")
        self.steps = []
        self.variables_state: Dict[str, Dict[str, Any]] = {}
        self.step_counter = 1
        self.timestamp = 0
        self.max_steps = 1000

    def trace_line(self, frame: types.FrameType, event: str, arg: Any):
        # We only care about line events
        if event != 'line':
            return self.trace_line

        if self.step_counter > self.max_steps:
            raise RuntimeError("Execution steps limit exceeded (probable infinite loop)")

        line_no = frame.f_lineno
        if line_no > len(self.lines):
            code_line = ""
        else:
            code_line = self.lines[line_no - 1].strip()

        current_locals = frame.f_locals.copy()
        
        # Filter to only data variables (exclude functions, modules, etc.)
        interesting_locals = {
            k: v for k, v in current_locals.items()
            if is_interesting_variable(k, v)
        }
        
        snapshot_vars = {}
        
        for k, val in interesting_locals.items():
            v = make_serializable(val)
            
            status = "unchanged"
            if k not in self.variables_state:
                status = "created"
            elif self.variables_state[k]["value"] != v:
                status = "modified"

            if status == "created":
                self.variables_state[k] = {
                    "name": k,
                    "value": v,
                    "type": get_js_type(val),
                    "status": "created",
                    "history": [v]
                }
            elif status == "modified":
                self.variables_state[k]["value"] = v
                self.variables_state[k]["type"] = get_js_type(val)
                self.variables_state[k]["status"] = "modified"
                self.variables_state[k]["history"].append(v)
            else:
                self.variables_state[k]["status"] = "unchanged"
            
            snapshot_vars[k] = dict(self.variables_state[k])
            snapshot_vars[k]["history"] = list(self.variables_state[k]["history"])

        # Mark variables that went out of scope as deleted
        # Only mark as deleted variables that were in scope and are now gone
        for k in list(self.variables_state.keys()):
            if k not in interesting_locals:
                # Don't add deleted vars to snapshot if they were never visible
                self.variables_state[k]["status"] = "deleted"
                snapshot_vars[k] = dict(self.variables_state[k])
                snapshot_vars[k]["history"] = list(self.variables_state[k]["history"])

        self.timestamp += 10
        self.steps.append({
            "id": f"step-{self.step_counter}",
            "stepNumber": self.step_counter,
            "lineNumber": line_no,
            "code": code_line,
            "timestamp": self.timestamp,
            "variables": snapshot_vars
        })
        self.step_counter += 1

        return self.trace_line

    def run(self):
        env = {
            "__builtins__": __builtins__
        }
        
        try:
            compiled = compile(self.code, "<string>", "exec")
        except Exception as e:
            return {
                "steps": [],
                "variables": [],
                "executionTime": 0,
                "error": f"Compilation error: {str(e)}"
            }

        old_trace = sys.gettrace()
        sys.settrace(self.trace_line)
        error_msg = None
        try:
            exec(compiled, env, env)
        except Exception as e:
            error_msg = f"Runtime error: {str(e)}"
        finally:
            sys.settrace(old_trace)
        
        # Final variables: only data variables
        final_vars = [
            v for v in self.variables_state.values()
        ]
        
        return {
            "steps": self.steps,
            "variables": final_vars,
            "executionTime": self.timestamp,
            "error": error_msg
        }

def run_trace(code: str):
    tracer = CodeTracer(code)
    return tracer.run()
