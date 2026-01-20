"""
Database migrations and seed data.
"""
from datetime import datetime, timedelta
from bson import ObjectId
from loguru import logger
from app.db.mongodb import get_database
from app.db.collections import Collections
from app.core.security import get_password_hash
from app.models.order import OrderStatus
from app.schemas.order import generate_order_number


async def seed_users(db=None) -> None:
    """Seed demo and admin users."""
    if db is None:
        db = get_database()
    
    # Create demo user
    demo_password = "demo123"
    demo_user = {
        "_id": ObjectId(),
        "email": "demo@medtech.com",
        "hashed_password": get_password_hash(demo_password),
        "full_name": "Демо Користувач",
        "phone": "+380501234567",
        "is_active": True,
        "is_admin": False,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    existing_user = await db[Collections.USERS].find_one({"email": demo_user["email"]})
    if not existing_user:
        await db[Collections.USERS].insert_one(demo_user)
        logger.info("Created demo user: demo@medtech.com / demo123")
    else:
        logger.info("Demo user already exists")
        # Update password hash to ensure it's correct
        await db[Collections.USERS].update_one(
            {"email": demo_user["email"]},
            {"$set": {"hashed_password": demo_user["hashed_password"], "updated_at": datetime.utcnow()}}
        )
        logger.info("Updated demo user password hash")

    # Create admin user
    admin_password = "admin123"
    admin_user = {
        "_id": ObjectId(),
        "email": "admin@medtech.com",
        "hashed_password": get_password_hash(admin_password),
        "full_name": "Адміністратор",
        "phone": "+380501234568",
        "is_active": True,
        "is_admin": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    existing_admin = await db[Collections.USERS].find_one({"email": admin_user["email"]})
    if not existing_admin:
        await db[Collections.USERS].insert_one(admin_user)
        logger.info("Created admin user: admin@medtech.com / admin123")
    else:
        logger.info("Admin user already exists")
        # Update password hash to ensure it's correct
        await db[Collections.USERS].update_one(
            {"email": admin_user["email"]},
            {"$set": {"hashed_password": admin_user["hashed_password"], "updated_at": datetime.utcnow()}}
        )
        logger.info("Updated admin user password hash")


async def seed_database() -> None:
    """Seed database with demo data."""
    db = get_database()
    logger.info("Starting database seeding...")

    # Clear existing data (optional - comment out if you want to keep existing data)
    # await db[Collections.CATEGORIES].delete_many({})
    # await db[Collections.PRODUCTS].delete_many({})
    # await db[Collections.USERS].delete_many({})

    # 1. Create Categories
    categories_data = [
        {
            "_id": ObjectId(),
            "name": "Діагностичне обладнання",
            "slug": "diagnostic-equipment",
            "description": "Сучасне діагностичне обладнання для медичних закладів",
            "is_active": True,
            "parent_id": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Моніторинг пацієнтів",
            "slug": "patient-monitoring",
            "description": "Системи моніторингу життєвих показників пацієнтів",
            "is_active": True,
            "parent_id": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Реанімаційне обладнання",
            "slug": "resuscitation-equipment",
            "description": "Обладнання для реанімації та інтенсивної терапії",
            "is_active": True,
            "parent_id": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Хірургічне обладнання",
            "slug": "surgical-equipment",
            "description": "Професійне хірургічне обладнання та інструменти",
            "is_active": True,
            "parent_id": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Лабораторне обладнання",
            "slug": "laboratory-equipment",
            "description": "Обладнання для медичних лабораторій",
            "is_active": True,
            "parent_id": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
    ]

    # Insert categories and get their IDs
    category_ids = {}
    for cat in categories_data:
        try:
            existing = await db[Collections.CATEGORIES].find_one({"slug": cat["slug"]})
            if not existing:
                result = await db[Collections.CATEGORIES].insert_one(cat)
                if result.inserted_id:
                    category_ids[cat["slug"]] = str(cat["_id"])
                    logger.info(f"Created category: {cat['name']} (ID: {result.inserted_id})")
                else:
                    logger.error(f"Failed to insert category: {cat['name']}")
            else:
                category_ids[cat["slug"]] = str(existing["_id"])
                logger.info(f"Category already exists: {cat['name']} (ID: {existing['_id']})")
        except Exception as e:
            logger.error(f"Error processing category {cat['name']}: {e}")
    
    if len(category_ids) == 0:
        logger.error("No categories were created or found! Cannot create products.")
        return

    # 2. Create Products
    products_data = [
        {
            "_id": ObjectId(),
            "name": "Електрокардіограф MedTech Pro-12",
            "description": "Професійний 12-канальний електрокардіограф з високою точністю вимірювання. Підтримує автоматичний аналіз ЕКГ, зберігання даних та передачу через USB/Wi-Fi. Ідеальний для кардіологічних відділень та амбулаторій.",
            "price": 125000.00,
            "category_id": category_ids["diagnostic-equipment"],
            "image_url": "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800",
            "stock": 5,
            "sku": "MT-ECG-001",
            "brand": "MedTech Pro",
            "specifications": {
                "Канали": "12",
                "Діапазон частот": "0.05-150 Гц",
                "Роздільна здатність": "5 мкВ",
                "Вага": "3.2 кг",
                "Гарантія": "2 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Монітор пацієнта MultiVital 5",
            "description": "Багатопараметровий монітор для відстеження життєвих показників пацієнта. Відображає ЕКГ, SpO2, NIBP, температуру та дихальну частоту. Великий кольоровий екран 15.6 дюймів з підсвіткою.",
            "price": 89000.00,
            "category_id": category_ids["patient-monitoring"],
            "image_url": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800",
            "stock": 8,
            "sku": "MT-MON-002",
            "brand": "MedTech Pro",
            "specifications": {
                "Екран": "15.6 дюймів TFT",
                "Параметри": "ЕКГ, SpO2, NIBP, Температура, Дихання",
                "Алерти": "Візуальні та звукові",
                "Пам'ять": "72 години",
                "Гарантія": "3 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Апарат штучної вентиляції легень Ventilator Pro",
            "description": "Сучасний апарат ШВЛ для інтенсивної терапії. Підтримує різні режими вентиляції, має вбудований компресор та систему безпеки. Ідеальний для реанімаційних відділень.",
            "price": 450000.00,
            "category_id": category_ids["resuscitation-equipment"],
            "image_url": "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800",
            "stock": 3,
            "sku": "MT-VENT-003",
            "brand": "MedTech Pro",
            "specifications": {
                "Режими вентиляції": "CMV, SIMV, CPAP, PSV",
                "Діапазон ЧД": "5-150 в/хв",
                "Діапазон ДО": "50-2000 мл",
                "Джерело живлення": "Електромережа + акумулятор",
                "Гарантія": "2 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Дефібрилятор автоматичний AED-Plus",
            "description": "Автоматичний зовнішній дефібрилятор для екстреної медичної допомоги. Голосові інструкції, автоматичний аналіз ритму серця. Простий у використанні для персоналу без спеціальної підготовки.",
            "price": 185000.00,
            "category_id": category_ids["resuscitation-equipment"],
            "image_url": "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=800",
            "stock": 6,
            "sku": "MT-AED-004",
            "brand": "MedTech Pro",
            "specifications": {
                "Тип": "Автоматичний зовнішній",
                "Енергія розряду": "До 200 Дж",
                "Аналіз ритму": "Автоматичний",
                "Голосові підказки": "Так",
                "Гарантія": "5 років"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Хірургічний світлодіодний освітлювач LED-5000",
            "description": "Потужний LED освітлювач для операційних. Холодне світло без ультрафіолету, регульована інтенсивність, стерилізація. Відмінна якість освітлення операційного поля.",
            "price": 75000.00,
            "category_id": category_ids["surgical-equipment"],
            "image_url": "https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=800",
            "stock": 12,
            "sku": "MT-LED-005",
            "brand": "MedTech Pro",
            "specifications": {
                "Тип": "LED",
                "Потужність": "5000 люкс",
                "Колірна температура": "4000-5000K",
                "Регулювання": "Плавне",
                "Гарантія": "3 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Аналізатор крові Hematology Analyzer H-3000",
            "description": "Автоматичний гематологічний аналізатор для швидкого аналізу крові. Визначає кількість клітин, гемоглобін, гематокрит та інші показники. Висока точність та швидкість аналізу.",
            "price": 320000.00,
            "category_id": category_ids["laboratory-equipment"],
            "image_url": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800",
            "stock": 4,
            "sku": "MT-HA-006",
            "brand": "MedTech Pro",
            "specifications": {
                "Параметри": "18+ показників",
                "Швидкість": "60 проб/година",
                "Об'єм проби": "20 мкл",
                "Пам'ять": "10000 результатів",
                "Гарантія": "2 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Ультразвуковий сканер US-Scan Pro",
            "description": "Портативний ультразвуковий сканер з високою роздільною здатністю. Підтримує різні датчики, режими сканування та зберігання зображень. Ідеальний для діагностики в різних галузях медицини.",
            "price": 280000.00,
            "category_id": category_ids["diagnostic-equipment"],
            "image_url": "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=800",
            "stock": 7,
            "sku": "MT-US-007",
            "brand": "MedTech Pro",
            "specifications": {
                "Екран": "15 дюймів TFT",
                "Частота": "2-18 МГц",
                "Датчики": "Конвексний, лінійний, секторний",
                "Пам'ять": "500 зображень",
                "Гарантія": "3 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Інфузійний насос Infusion Pump IP-200",
            "description": "Точний інфузійний насос для контрольованого введення ліків. Програмується, має систему попередження про закінчення рідини та закупорку. Безпечний та надійний.",
            "price": 45000.00,
            "category_id": category_ids["patient-monitoring"],
            "image_url": "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800",
            "stock": 15,
            "sku": "MT-IP-008",
            "brand": "MedTech Pro",
            "specifications": {
                "Діапазон швидкості": "0.1-999 мл/год",
                "Точність": "±2%",
                "Алерти": "Закупорка, закінчення, помилка",
                "Пам'ять": "100 програм",
                "Гарантія": "2 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Рентгенівський апарат X-Ray Digital DR-500",
            "description": "Цифровий рентгенівський апарат з високою роздільною здатністю. Швидке отримання зображень, низька доза опромінення, автоматична обробка зображень.",
            "price": 850000.00,
            "category_id": category_ids["diagnostic-equipment"],
            "image_url": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800",
            "stock": 2,
            "sku": "MT-XR-009",
            "brand": "MedTech Pro",
            "specifications": {
                "Тип": "Цифровий",
                "Роздільна здатність": "4096×4096 пікселів",
                "Доза опромінення": "Мінімальна",
                "Швидкість": "Миттєве зображення",
                "Гарантія": "3 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "_id": ObjectId(),
            "name": "Ендоскоп гнучкий GastroFlex HD",
            "description": "Високоякісний гнучкий ендоскоп для гастроентерології. HD відео, широкий кут огляду, система очищення. Ідеальний для діагностики та мінімально інвазивних процедур.",
            "price": 420000.00,
            "category_id": category_ids["diagnostic-equipment"],
            "image_url": "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=800",
            "stock": 5,
            "sku": "MT-ENDO-010",
            "brand": "MedTech Pro",
            "specifications": {
                "Діаметр": "9.8 мм",
                "Довжина": "1100 мм",
                "Кут огляду": "140°",
                "Роздільна здатність": "HD 1920×1080",
                "Гарантія": "2 роки"
            },
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
    ]

    # Insert products
    inserted_count = 0
    for product in products_data:
        try:
            existing = await db[Collections.PRODUCTS].find_one({"sku": product["sku"]})
            if not existing:
                result = await db[Collections.PRODUCTS].insert_one(product)
                if result.inserted_id:
                    inserted_count += 1
                    logger.info(f"Created product: {product['name']} (ID: {result.inserted_id})")
                else:
                    logger.warning(f"Failed to insert product: {product['name']}")
            else:
                logger.info(f"Product already exists: {product['name']}")
        except Exception as e:
            logger.error(f"Error inserting product {product['name']}: {e}")
    
    logger.info(f"Total products inserted: {inserted_count} out of {len(products_data)}")

    # 3. Create demo user
    await seed_users(db)

    # 4. Create demo orders
    await seed_orders(db)

    logger.info("Database seeding completed successfully!")


async def run_migrations() -> None:
    """Run database migrations."""
    db = get_database()
    logger.info("Running database migrations...")

    # Create indexes if they don't exist
    try:
        # Products indexes
        await db[Collections.PRODUCTS].create_index("name")
        await db[Collections.PRODUCTS].create_index("category_id")
        await db[Collections.PRODUCTS].create_index("price")
        await db[Collections.PRODUCTS].create_index([("name", "text"), ("description", "text")])

        # Categories index
        await db[Collections.CATEGORIES].create_index("slug", unique=True)

        # Users indexes
        await db[Collections.USERS].create_index("email", unique=True)

        # Orders indexes
        await db[Collections.ORDERS].create_index("user_id")
        await db[Collections.ORDERS].create_index("created_at")

        logger.info("Migrations completed successfully!")
    except Exception as e:
        logger.warning(f"Some indexes may already exist: {e}")


async def seed_orders(db=None) -> None:
    """Seed demo orders with real users and products."""
    if db is None:
        db = get_database()
    
    logger.info("Starting orders seeding...")
    
    # Get demo user
    demo_user = await db[Collections.USERS].find_one({"email": "demo@medtech.com"})
    if not demo_user:
        logger.warning("Demo user not found, skipping orders seeding")
        return
    
    demo_user_id = demo_user["_id"]
    
    # Get all products
    products = await db[Collections.PRODUCTS].find({"is_active": True}).to_list(length=20)
    if not products:
        logger.warning("No products found, skipping orders seeding")
        return
    
    # Create orders with different statuses and dates
    orders_data = []
    
    # Order 1: PENDING (today)
    if len(products) >= 2:
        order1_items = [
            {
                "product_id": str(products[0]["_id"]),
                "product_name": products[0]["name"],
                "quantity": 1,
                "price": products[0]["price"],
                "subtotal": products[0]["price"] * 1,
            },
            {
                "product_id": str(products[1]["_id"]),
                "product_name": products[1]["name"],
                "quantity": 2,
                "price": products[1]["price"],
                "subtotal": products[1]["price"] * 2,
            },
        ]
        order1_total = sum(item["subtotal"] for item in order1_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order1_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order1_total,
            "status": OrderStatus.PENDING.value,
            "notes": "Термінове замовлення",
            "created_at": datetime.utcnow() - timedelta(hours=2),
            "updated_at": datetime.utcnow() - timedelta(hours=2),
        })
    
    # Order 2: CONFIRMED (yesterday)
    if len(products) >= 1:
        order2_items = [
            {
                "product_id": str(products[2]["_id"]),
                "product_name": products[2]["name"],
                "quantity": 1,
                "price": products[2]["price"],
                "subtotal": products[2]["price"] * 1,
            },
        ]
        order2_total = sum(item["subtotal"] for item in order2_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order2_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order2_total,
            "status": OrderStatus.CONFIRMED.value,
            "notes": None,
            "created_at": datetime.utcnow() - timedelta(days=1),
            "updated_at": datetime.utcnow() - timedelta(days=1, hours=-2),
        })
    
    # Order 3: PROCESSING (2 days ago)
    if len(products) >= 3:
        order3_items = [
            {
                "product_id": str(products[3]["_id"]),
                "product_name": products[3]["name"],
                "quantity": 1,
                "price": products[3]["price"],
                "subtotal": products[3]["price"] * 1,
            },
            {
                "product_id": str(products[4]["_id"]),
                "product_name": products[4]["name"],
                "quantity": 1,
                "price": products[4]["price"],
                "subtotal": products[4]["price"] * 1,
            },
        ]
        order3_total = sum(item["subtotal"] for item in order3_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order3_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order3_total,
            "status": OrderStatus.PROCESSING.value,
            "notes": "Потрібна перевірка перед відправкою",
            "created_at": datetime.utcnow() - timedelta(days=2),
            "updated_at": datetime.utcnow() - timedelta(days=1),
        })
    
    # Order 4: SHIPPED (3 days ago)
    if len(products) >= 2:
        order4_items = [
            {
                "product_id": str(products[5]["_id"]),
                "product_name": products[5]["name"],
                "quantity": 1,
                "price": products[5]["price"],
                "subtotal": products[5]["price"] * 1,
            },
        ]
        order4_total = sum(item["subtotal"] for item in order4_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order4_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order4_total,
            "status": OrderStatus.SHIPPED.value,
            "notes": "Відправлено через Нова Пошта, ТТН: 12345678901234",
            "created_at": datetime.utcnow() - timedelta(days=3),
            "updated_at": datetime.utcnow() - timedelta(days=2),
        })
    
    # Order 5: DELIVERED (5 days ago)
    if len(products) >= 2:
        order5_items = [
            {
                "product_id": str(products[6]["_id"]),
                "product_name": products[6]["name"],
                "quantity": 1,
                "price": products[6]["price"],
                "subtotal": products[6]["price"] * 1,
            },
            {
                "product_id": str(products[7]["_id"]),
                "product_name": products[7]["name"],
                "quantity": 1,
                "price": products[7]["price"],
                "subtotal": products[7]["price"] * 1,
            },
        ]
        order5_total = sum(item["subtotal"] for item in order5_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order5_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order5_total,
            "status": OrderStatus.DELIVERED.value,
            "notes": None,
            "created_at": datetime.utcnow() - timedelta(days=5),
            "updated_at": datetime.utcnow() - timedelta(days=4),
        })
    
    # Order 6: CANCELLED (4 days ago)
    if len(products) >= 1:
        order6_items = [
            {
                "product_id": str(products[8]["_id"]),
                "product_name": products[8]["name"],
                "quantity": 1,
                "price": products[8]["price"],
                "subtotal": products[8]["price"] * 1,
            },
        ]
        order6_total = sum(item["subtotal"] for item in order6_items)
        orders_data.append({
            "_id": ObjectId(),
            "user_id": demo_user_id,
            "order_number": generate_order_number(),
            "items": order6_items,
            "shipping_address": {
                "full_name": "Демо Користувач",
                "street": "вул. Хрещатик, 1",
                "city": "Київ",
                "postal_code": "01001",
                "country": "Україна",
                "phone": "+380501234567",
            },
            "total": order6_total,
            "status": OrderStatus.CANCELLED.value,
            "notes": "Скасовано за запитом клієнта",
            "created_at": datetime.utcnow() - timedelta(days=4),
            "updated_at": datetime.utcnow() - timedelta(days=3, hours=12),
        })
    
    # Insert orders
    inserted_count = 0
    for order in orders_data:
        try:
            # Check if order with same order_number already exists
            existing = await db[Collections.ORDERS].find_one({"order_number": order["order_number"]})
            if not existing:
                result = await db[Collections.ORDERS].insert_one(order)
                if result.inserted_id:
                    inserted_count += 1
                    logger.info(f"Created order: {order['order_number']} (Status: {order['status']}, Total: {order['total']} грн)")
                else:
                    logger.warning(f"Failed to insert order: {order['order_number']}")
            else:
                logger.info(f"Order already exists: {order['order_number']}")
        except Exception as e:
            logger.error(f"Error inserting order {order.get('order_number', 'unknown')}: {e}")
    
    logger.info(f"Total orders inserted: {inserted_count} out of {len(orders_data)}")
