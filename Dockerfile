FROM nginx:1.18.0-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY ./dist/staff-performance-frontend /usr/share/nginx/html