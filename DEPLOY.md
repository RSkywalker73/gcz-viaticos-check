# Deployment Instructions (Coolify)

This application is containerized and ready for deployment on Coolify.

## 1. Push Code
Push this entire repository to your Git provider (GitHub/GitLab).

## 2. Create Application in Coolify
1. Go to your Coolify dashboard.
2. Click **+ New Resource**.
3. Select **Application** -> **Public Repository** (or Private if applicable).
4. Select your repository.
5. Configuration:
    - **Build Pack**: `Dockerfile`
    - **Port**: `3000`
    - **Domain**: Set your desired domain (e.g., `expenses.yourdomain.com`).

## 3. Persistent Storage (CRITICAL)
To ensure uploaded Excel data survives restarts:
1. Go to the **Storage** tab in your Coolify service settings.
2. Click **Add Volume**.
3. Configure:
    - **Name**: `expense-data` (or any name)
    - **Destination Path**: `/app/data`
4. Click **Save**.

## 4. Deploy
Click **Deploy**.

## 5. Usage
- **User Mode**: Search by Name or DNI.
- **Admin Mode**: Click the "Admin" button in the top right.
    - **Password**: `admin123`
    - **Upload**: Drag & Drop your `.xlsx` file.

## Excel Format
The system expects an Excel file with the following columns (case-insensitive):
- `mes` (e.g. "2024-08")
- `dni`
- `nombre`
- `staff`
- `movilidad` (Number)
- `viaticos` (Number)
