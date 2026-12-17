FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip intsall --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python" , "app.py"]