FROM python:3.12-slim-bookworm@sha256:44cf1793efa7c7a476bb0f2cff81443f4a072c90c1cb127e2924933daa3e8c64
WORKDIR /srv/nexus-engine
COPY requirements.lock .
RUN pip install --no-cache-dir -r requirements.lock \
    && useradd --system --no-create-home engine
COPY app ./app
USER engine
EXPOSE 8001
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001", "--no-access-log"]
