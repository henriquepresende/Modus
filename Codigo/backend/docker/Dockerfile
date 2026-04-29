FROM php:8.2-cli

RUN apt-get update && apt-get install -y \
    git curl unzip libzip-dev zip libpng-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo pdo_mysql gd zip bcmath

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

RUN chmod -R 777 /var/www

CMD php artisan serve --host=0.0.0.0 --port=8000