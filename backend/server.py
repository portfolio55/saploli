"""Sapori del Belice International - FastAPI entrypoint."""
import logging
from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware

import database  # noqa: F401 (initializes mongo client)
from seed_catalog import seed_catalog
from routes_catalog import router as catalog_router
from routes_checkout import router as checkout_router
from routes_auth import router as auth_router
from routes_meta import router as meta_router
from routes_admin import router as admin_router, public_router as files_router

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("server")

app = FastAPI(title="Sapori del Belice International API")

base_router = APIRouter(prefix="/api")


@base_router.get("/")
async def root():
    return {"message": "Sapori del Belice International API", "status": "ok"}


@base_router.get("/health")
async def health():
    count = await database.products.count_documents({})
    return {"status": "ok", "products": count}


app.include_router(base_router)
app.include_router(catalog_router)
app.include_router(checkout_router)
app.include_router(auth_router)
app.include_router(meta_router)
app.include_router(admin_router)
app.include_router(files_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    try:
        n = await seed_catalog()
        logger.info(f"startup complete; catalog products = {n}")
    except Exception as e:
        logger.error(f"seed error: {e}")
    try:
        from storage_service import init_storage
        init_storage()
        logger.info("object storage ready")
    except Exception as e:
        logger.warning(f"object storage init deferred: {e}")


@app.on_event("shutdown")
async def on_shutdown():
    database.client.close()
