import io
import sys
import os
import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

# Ensure backend root is on sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app


@pytest.fixture
def client():
    """FastAPI TestClient fixture."""
    return TestClient(app)


@pytest.fixture
def sample_png_bytes():
    """Generates a valid small PNG image in bytes."""
    img = Image.new("RGB", (200, 100), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.text((10, 10), "RS Khatian 512", fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture
def sample_jpeg_bytes():
    """Generates a valid small JPEG image in bytes."""
    img = Image.new("RGB", (200, 100), color=(240, 240, 240))
    draw = ImageDraw.Draw(img)
    draw.text((10, 10), "CS Porcha 102", fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()
