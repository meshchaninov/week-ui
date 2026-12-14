FROM nginx:stable-alpine
COPY --chmod=644 site/index.html /usr/share/nginx/html/index.html
COPY site/ui3/ /usr/share/nginx/html/ui3/
RUN chmod 755 /usr/share/nginx/html/ui3 && chmod 644 /usr/share/nginx/html/ui3/*
