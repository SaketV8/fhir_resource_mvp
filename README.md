# MVP: FHIR Resource Tabular Viewer

This repository contains a **Minimum Viable Product (MVP)** for enhancing the FHIR Resource Tabular Viewer by extending support for **multiple data sources**, including:

* 📂 Local file uploads (JSON / NDJSON)
* ☁️ AWS S3-compatible storage (using MinIO for local development)

The goal of this prototype is to demonstrate the feasibility of **multi-source data ingestion and unified processing**

---

## ✨ Features

* Multi-source data support (Local + S3)
* Unified backend abstraction for data handling
* Efficient processing of FHIR datasets
* Prototype UI for uploading and visualizing data
* Local S3 simulation using MinIO

---

## 🏗️ Architecture

Simplified Architectural diagram

<p align="center">
  <img src="./docs/assets/architectural_diagram_v1.png" alt="Simplified Architectural diagram" width="60%" height="520">
</p>


## 🛠️ Run on Your Machine

### Frontend

```bash
npm install
npm run dev
```

---

### Local S3 Setup (MinIO)

Run MinIO using Docker:

```bash
docker run -d \
  --name minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e "MINIO_ROOT_USER=minioadmin" \
  -e "MINIO_ROOT_PASSWORD=minioadmin" \
  -v minio_data:/data \
  quay.io/minio/minio server /data --console-address ":9001"
```

#### 🌐 Access MinIO Console

* URL: [http://localhost:9001](http://localhost:9001)
* Username: `minioadmin`
* Password: `minioadmin`

#### 📦 Create Bucket

1. Go to **Buckets**
2. Click **Create Bucket**
3. Name it: `fhir-files`

---

### Backend Setup

```bash
cd backend
```

#### 🪟 Windows Setup

```bash
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## Sample Data for Testing

You can use publicly available FHIR datasets:

🔗 [https://github.com/smart-on-fhir/sample-bulk-fhir-datasets](https://github.com/smart-on-fhir/sample-bulk-fhir-datasets)

### Steps:

* Download and extract the dataset
* Use the following files:

  * `Patient.000.ndjson`
  * `Observation.000.ndjson`

These files can be:

* Uploaded directly as **local input**
* Uploaded to **S3 (MinIO)** for testing remote data ingestion

---

## Pototype Build in Action

> kindly wait for a sec to load the demo...

#### Local file as data source

<div align="center">
  <img src="./docs/demo/local_demo.gif" alt="Orbit-Go in action gif">
</div>

#### S3 as data source

<div align="center">
  <img src="./docs/demo/s3_demo.gif" alt="Orbit-Go in action gif">
</div>


<!-- ## Demo Preview

### 📂 Local File as Data Source

<p align="center">
  <img src="./docs/assets/local_file.png" alt="Local file upload preview" width="80%">
</p>

### ☁️ S3 File as Data Source

<p align="center">
  <img src="./docs/assets/s3_upload.png" alt="S3 upload preview" width="80%">
</p> -->

---

## 🌸 Purpose of this MVP

This prototype demonstrates:

* Feasibility of **multi-source data integration**

---

## ✨ Note

This is an MVP developed as part of a **GSoC proposal**, focusing on validating the core architecture and workflow. Further improvements and refinements will be implemented during the full project timeline.

---
