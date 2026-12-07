from functools import lru_cache

import httpx
from supabase import Client, ClientOptions, create_client

from app.config import get_settings


@lru_cache
def get_db() -> Client:
    """Supabase client using the service-role key.

    RLS is enabled on every table with no policies, so this key is the only
    path to the data. Tenant isolation is enforced by the repos, which scope
    every query by clerk_org_id.
    """
    settings = get_settings()
    # postgrest-py defaults to HTTP/2, which multiplexes every request over one
    # connection. This client is shared by all of FastAPI's worker threads, so
    # one broken read there failed requests with a 500. HTTP/1.1 gives each
    # concurrent request its own pooled connection.
    http = httpx.Client(http2=False, follow_redirects=True, timeout=30)
    return create_client(
        settings.supabase_url,
        settings.supabase_service_role_key,
        options=ClientOptions(httpx_client=http),
    )
