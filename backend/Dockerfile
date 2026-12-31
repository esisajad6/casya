FROM python:3.12.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8000
WORKDIR /app
COPY requirements.txt .
RUN pip config set global.index-url https://mirror-pypi.runflare.com/simple && pip config set global.trusted-host mirror-pypi.runflare.com && python -m pip install --no-cache-dir -r requirements.txt
COPY . .
USER 10001:10001
ENTRYPOINT ["sh", "entrypoint.sh"]
CMD ["sh", "-c", "exec gunicorn config.wsgi:application --bind 0.0.0.0:$PORT"]
