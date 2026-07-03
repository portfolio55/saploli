"""Pydantic models / request schemas."""
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone


def _uuid():
    return str(uuid.uuid4())


def _now():
    return datetime.now(timezone.utc).isoformat()


class CartItemIn(BaseModel):
    slug: str
    qty: int = 1


class QuoteRequest(BaseModel):
    items: List[CartItemIn]
    country: str = "IT"
    carrier_id: Optional[str] = None
    vat_number: Optional[str] = None
    currency: str = "EUR"
    promo_code: Optional[str] = None


class RelayRequest(BaseModel):
    country: str
    postcode: str = ""


class AddressModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    label: Optional[str] = ""
    first_name: str = ""
    last_name: str = ""
    company: Optional[str] = ""
    address1: str = ""
    address2: Optional[str] = ""
    city: str = ""
    postcode: str = ""
    country: str = "IT"
    phone: Optional[str] = ""


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str = ""
    last_name: str = ""


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RelayPoint(BaseModel):
    id: str
    name: str
    address: str
    city: str = ""
    postcode: str = ""
    country: str = ""
    hours: str = ""
    distance_m: int = 0


class OrderItemIn(BaseModel):
    slug: str
    qty: int


class CreateOrderRequest(BaseModel):
    items: List[OrderItemIn]
    email: EmailStr
    shipping_address: AddressModel
    billing_address: Optional[AddressModel] = None
    carrier_id: str = "home_standard"
    relay_point: Optional[RelayPoint] = None
    vat_number: Optional[str] = None
    currency: str = "EUR"
    lang: str = "it"
    note: Optional[str] = ""
    promo_code: Optional[str] = None


class PaymentSessionRequest(BaseModel):
    order_id: str
    origin_url: str


class PayPalCaptureRequest(BaseModel):
    order_id: str


class ReviewRequest(BaseModel):
    rating: int
    title: Optional[str] = ""
    body: str = ""
    author_name: Optional[str] = ""


class NewsletterRequest(BaseModel):
    email: EmailStr
    lang: str = "it"


# ---------------------------------------------------------------------------
# Admin schemas
# ---------------------------------------------------------------------------
class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str


class AdminProductIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    slug: Optional[str] = None
    category_slug: str = "gastronomia"
    category_it: Optional[str] = ""
    subcategory: Optional[str] = None
    tags: List[str] = []
    price_eur: float = 0.0
    compare_at_eur: Optional[float] = None
    stock: int = 0
    sku: Optional[str] = ""
    image: Optional[str] = ""
    images: List[str] = []
    description_text_it: Optional[str] = ""
    description_html_it: Optional[str] = ""
    seo_title: Optional[str] = ""
    seo_description: Optional[str] = ""
    certifications: List[str] = []
    dietary: List[str] = []
    region: Optional[str] = "Sicilia"
    is_alcohol: bool = False
    weight_g: int = 500
    featured: bool = False
    cross_sell: List[str] = []


class CategoryIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    slug: Optional[str] = None
    names: Dict[str, str] = {}
    icon: Optional[str] = "Package"
    subcategories: List[str] = []


class PromoCodeIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    code: str
    type: str = "percent"  # percent | fixed | free_shipping
    value: float = 0.0
    min_subtotal_eur: float = 0.0
    active: bool = True
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    usage_limit: int = 0


class OrderUpdateIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    status: Optional[str] = None
    payment_status: Optional[str] = None
    tracking_number: Optional[str] = None
    carrier_name: Optional[str] = None
    admin_note: Optional[str] = None
