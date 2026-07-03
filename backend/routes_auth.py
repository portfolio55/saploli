"""Authentication + customer account routes."""
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends

from database import customers, orders
from models import RegisterRequest, LoginRequest, AddressModel
from auth_utils import (hash_password, verify_password, create_token, get_current_customer)
from rate_limit import login_rate_limit

router = APIRouter(prefix="/api")


def _public_customer(c: dict):
    return {
        "id": c["id"], "email": c["email"],
        "first_name": c.get("first_name", ""), "last_name": c.get("last_name", ""),
        "role": c.get("role", "customer"),
        "addresses": c.get("addresses", []),
    }


@router.post("/auth/register")
async def register(body: RegisterRequest):
    existing = await customers.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(400, "An account with this email already exists")
    cid = str(uuid.uuid4())
    doc = {
        "id": cid,
        "email": body.email.lower(),
        "password": hash_password(body.password),
        "first_name": body.first_name,
        "last_name": body.last_name,
        "addresses": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await customers.insert_one(doc)
    token = create_token(cid, doc["email"])
    return {"token": token, "customer": _public_customer(doc)}


@router.post("/auth/login")
async def login(body: LoginRequest, _rl=Depends(login_rate_limit)):
    c = await customers.find_one({"email": body.email.lower()})
    if not c or not verify_password(body.password, c["password"]):
        raise HTTPException(401, "Invalid email or password")
    token = create_token(c["id"], c["email"])
    return {"token": token, "customer": _public_customer(c)}


@router.get("/auth/me")
async def me(customer=Depends(get_current_customer)):
    c = await customers.find_one({"id": customer["id"]})
    if not c:
        raise HTTPException(404, "Customer not found")
    return _public_customer(c)


@router.get("/account/orders")
async def account_orders(customer=Depends(get_current_customer)):
    c = await customers.find_one({"id": customer["id"]}, {"_id": 0, "email": 1})
    query = {"$or": [{"customer_id": customer["id"]}, {"email": c["email"]}]}
    docs = await orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@router.get("/account/addresses")
async def list_addresses(customer=Depends(get_current_customer)):
    c = await customers.find_one({"id": customer["id"]}, {"_id": 0, "addresses": 1})
    return c.get("addresses", []) if c else []


@router.post("/account/addresses")
async def add_address(body: AddressModel, customer=Depends(get_current_customer)):
    addr = body.model_dump()
    if not addr.get("id"):
        addr["id"] = str(uuid.uuid4())
    await customers.update_one({"id": customer["id"]}, {"$push": {"addresses": addr}})
    c = await customers.find_one({"id": customer["id"]}, {"_id": 0, "addresses": 1})
    return c.get("addresses", [])


@router.delete("/account/addresses/{address_id}")
async def delete_address(address_id: str, customer=Depends(get_current_customer)):
    await customers.update_one({"id": customer["id"]},
                               {"$pull": {"addresses": {"id": address_id}}})
    c = await customers.find_one({"id": customer["id"]}, {"_id": 0, "addresses": 1})
    return c.get("addresses", [])
