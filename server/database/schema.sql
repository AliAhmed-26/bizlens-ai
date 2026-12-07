DROP TABLE IF EXISTS uploaded_file_rows CASCADE;
DROP TABLE IF EXISTS uploaded_files CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS businesses CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS refresh_tokens CASCADE;


CREATE TABLE businesses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE categories (
	id SERIAL PRIMARY KEY,
	business_id INTEGER NOT NULL,
	name VARCHAR(100) NOT NULL,
	FOREIGN KEY(business_id) REFERENCES businesses(id)
);

CREATE TABLE products (
	id SERIAL PRIMARY KEY,
	business_id INTEGER NOT NULL,
	category_id INTEGER NOT NULL,
	name VARCHAR(100) NOT NULL,
	price FLOAT NOT NULL,
	stock INTEGER NOT NULL,
	FOREIGN KEY(business_id) REFERENCES businesses(id),
	FOREIGN KEY(category_id) REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    country VARCHAR(100),
    FOREIGN KEY(business_id) REFERENCES businesses(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
	id SERIAL PRIMARY KEY,
	business_id INTEGER NOT NULL,
	customer_id INTEGER NOT NULL,
	total_amount FLOAT NOT NULL,
	status VARCHAR(20) NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY(business_id) REFERENCES businesses(id),
	FOREIGN KEY(customer_id) REFERENCES customers(id)
);


CREATE TABLE order_items (
	id SERIAL PRIMARY KEY,
	order_id INTEGER NOT NULL,
	product_id INTEGER NOT NULL,
	unit_price FLOAT NOT NULL,
    quantity INTEGER NOT NULL,
	FOREIGN KEY(order_id) REFERENCES orders(id),
	FOREIGN KEY(product_id) REFERENCES products(id)
);

CREATE TABLE uploaded_files(
	file_id SERIAL PRIMARY KEY,
	business_id INTEGER NOT NULL,
	file_name VARCHAR(255) NOT NULL,

	stored_name VARCHAR(255) NOT NULL,
	file_path TEXT NOT NULL,
	file_type VARCHAR(10) NOT NULL,

	file_size BIGINT NOT NULL,
	processing_status VARCHAR(20) DEFAULT 'Uploaded',
	row_count INTEGER DEFAULT 0,

	uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

	FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE,

	CONSTRAINT valid_file_type 
		CHECK(
			file_type IN ('csv', 'xls', 'xlsx')
		),

	CONSTRAINT valid_processing_status
        CHECK (
            processing_status IN (
                'Uploaded',
                'Processing',
                'Processed',
                'Failed'
            )
        )
);


CREATE TABLE uploaded_file_rows (
	id SERIAL PRIMARY KEY,
    file_id INTEGER NOT NULL,
    row_number INTEGER NOT NULL,

	row_data JSONB NOT NULL,

    FOREIGN KEY (file_id)
        REFERENCES uploaded_files(file_id)
        ON DELETE CASCADE,

    UNIQUE (file_id, row_number)
);

CREATE TABLE users(
	user_id SERIAL PRIMARY KEY,
	business_id INTEGER NOT NULL,
	name VARCHAR(190) NOT NULL,
	email VARCHAR(255) UNIQUE NOT NULL,
	password VARCHAR(255) NOT NULL,
	user_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_expires_at
ON refresh_tokens(expires_at);