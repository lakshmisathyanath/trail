FROM python:3.14-slim

WORKDIR /app

COPY . .

RUN pip install --no-cache-dir django==6.1.1
RUN pip install --no-cache-dir djangorestframework
RUN pip install --no-cache-dir django-cors-headers
RUN pip install --no-cache-dir psycopg2-binary

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
