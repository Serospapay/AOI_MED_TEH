# MedTech Future - Інтернет-магазин медичної техніки

Сучасний full-stack інтернет-магазин медичної техніки з акцентом на надійність, швидкість та професійний дизайн.

## 🚀 Технологічний стек

### Backend
- **FastAPI** - Асинхронний Python веб-фреймворк
- **Pydantic v2** - Валідація даних
- **Motor** - Асинхронний MongoDB драйвер
- **Loguru** - Потужне логування з ротацією
- **JWT** - Аутентифікація

### Frontend
- **Next.js 14+** (App Router) - React фреймворк
- **TypeScript** - Типізація
- **Shadcn/ui** - UI компоненти
- **Tailwind CSS** - Стилізація
- **Zustand** - State management
- **TanStack Query** - Кешування та синхронізація даних

### Infrastructure
- **MongoDB 7.0** - NoSQL база даних
- **Docker Compose** - Оркестрація сервісів

## 📁 Структура проекту

```
medtech-future/
├── backend/          # FastAPI додаток
├── frontend/         # Next.js додаток
├── docker-compose.yml
└── README.md
```

## 🛠️ Швидкий старт

### Вимоги
- Docker & Docker Compose
- Git

### Запуск проекту

1. **Клонуйте репозиторій** (якщо потрібно)

2. **Створіть `.env` файл** на основі `.env.example`:
```bash
cp .env.example .env
```

   Або створіть `.env` вручну з наступним вмістом:
```env
MONGO_DATABASE=medtech
MONGODB_URL=mongodb://localhost:27017/medtech
SECRET_KEY=your-secret-key-change-in-production-min-32-chars
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

   **Примітка:** Якщо ви запускаєте backend локально (не в Docker), використовуйте `mongodb://localhost:27017/medtech`. 
   Якщо backend в Docker, але MongoDB локально, використовуйте `mongodb://host.docker.internal:27017/medtech` (Windows/Mac) 
   або IP адресу хоста (Linux).

3. **Запустіть всі сервіси однією командою**:
```bash
docker-compose up
```

4. **Доступ до сервісів**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs
   - MongoDB: localhost:27017

### Зупинка
```bash
docker-compose down
```

### Очищення (видалення volumes)
```bash
docker-compose down -v
```

## 🔧 Розробка

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🚀 Швидкі команди (Windows)

Для зручності створені batch файли:

- **start.bat** - Запуск всіх сервісів
- **stop.bat** - Зупинка всіх сервісів

### Запуск:
```bash
start.bat
```

### Зупинка:
```bash
stop.bat
```

## 🗄️ База даних та демо-дані

Проект автоматично наповнює базу даних демо-даними при першому запуску (тільки в режимі development).

### Демо-дані включають:

- **5 категорій** медичної техніки:
  - Діагностичне обладнання
  - Моніторинг пацієнтів
  - Реанімаційне обладнання
  - Хірургічне обладнання
  - Лабораторне обладнання

- **10 продуктів** з повною інформацією:
  - Електрокардіограф
  - Монітор пацієнта
  - Апарат ШВЛ
  - Дефібрилятор
  - Хірургічний освітлювач
  - Аналізатор крові
  - Ультразвуковий сканер
  - Інфузійний насос
  - Рентгенівський апарат
  - Ендоскоп

- **Демо-користувач**:
  - Email: `demo@medtech.com`
  - Password: `demo123`

### Ручне наповнення БД

Якщо потрібно наповнити БД вручну:

```bash
# Через Python
cd backend
python -m app.db.seed
```

### Перевірка роботи API

Якщо товари не відображаються на сайті:

1. **Перевірте чи запущений backend:**
   - Відкрийте: http://localhost:8000/docs
   - Або: http://localhost:8000/api/v1/products

2. **Якщо backend не запущений:**
   ```bash
   start.bat
   # або
   docker-compose up
   ```

3. **Якщо база даних порожня:**
   - БД автоматично наповнюється при першому запуску
   - Або запустіть seed вручну (див. вище)

### Міграції

Міграції запускаються автоматично при старті backend. Вони створюють необхідні індекси для оптимізації запитів.

## 📝 Ліцензія

Проект розроблений для дипломної роботи.
