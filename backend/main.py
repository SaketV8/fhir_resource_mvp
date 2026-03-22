from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import boto3
from uuid import uuid4

from scalar_fastapi import get_scalar_api_reference

from utils import parse_ndjson, get_patient_id, get_display, process_resources

app = FastAPI()

# Allowing CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# using the boto3 client for interacting with s3
s3 = boto3.client(
    "s3",
    endpoint_url="http://localhost:9000",
    aws_access_key_id="minioadmin",
    aws_secret_access_key="minioadmin",
)

BUCKET_NAME = "fhir-files"


# available routes
@app.get("/test")
def test():
    return {"message": "I am alive :)"}


@app.get("/scalar", include_in_schema=False)
async def scalar_html():
    return get_scalar_api_reference(
        openapi_url=app.openapi_url,
        title=app.title,
    )


# for uploading local files
@app.post("/upload")
async def upload_local(files: List[UploadFile] = File(...)):
    all_resources = []

    for file in files:
        content = await file.read()
        if file.filename.endswith(".ndjson"):
            all_resources.extend(parse_ndjson(content))

    return process_resources(all_resources)


# for uploading to s3 bucket
@app.post("/upload-to-s3")
async def upload_to_s3(files: List[UploadFile] = File(...)):
    keys = []

    for file in files:
        content = await file.read()
        key = f"{uuid4()}-{file.filename}"

        s3.put_object(
            Bucket=BUCKET_NAME,
            Key=key,
            Body=content,
            ContentType=file.content_type
        )

        keys.append(key)

    return {"keys": keys}


# Read from S3 bucket using the key
@app.post("/upload-s3")
async def upload_from_s3(keys: List[str] = Body(...)):
    all_resources = []

    for key in keys:
        obj = s3.get_object(Bucket=BUCKET_NAME, Key=key)
        content = obj["Body"].read()

        if key.endswith(".ndjson"):
            all_resources.extend(parse_ndjson(content))

    return process_resources(all_resources)