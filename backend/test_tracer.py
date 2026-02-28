from tracer import run_trace
import json

code = """
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

result = factorial(3)
"""

res = run_trace(code)

print("Steps count:", len(res["steps"]))
print("Variables tracked:", len(res["variables"]))
print(json.dumps(res, indent=2))
