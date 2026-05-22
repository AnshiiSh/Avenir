import atexit
import os
import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

TEST_DATABASE_PATH = Path(__file__).with_name(f"test_avenir_{os.getpid()}.db")
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DATABASE_PATH.as_posix()}"


@atexit.register
def remove_test_database() -> None:
    try:
        TEST_DATABASE_PATH.unlink(missing_ok=True)
    except OSError:
        pass


def pytest_sessionfinish(session, exitstatus) -> None:
    try:
        from app.db import engine

        engine.dispose()
    except Exception:
        pass
    remove_test_database()
