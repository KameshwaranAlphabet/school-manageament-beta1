# Custom Domain Deployment Guide: Firebase & GoDaddy

This guide will walk you through the process of connecting your custom domain `app.myalphabet.school` from GoDaddy to your Firebase Hosting project.

---

### **Part 1: Firebase Console Setup**

First, you need to tell Firebase about your custom domain. Firebase will then give you the specific DNS records you need to add in GoDaddy.

1.  **Open Firebase Hosting**:
    *   Go to the [Firebase Console](https://console.firebase.google.com/).
    *   Select your project.
    *   In the left-hand navigation menu, go to **Build > Hosting**.

2.  **Add Custom Domain**:
    *   Click on the **"Add custom domain"** button.
    *   When prompted, enter the domain you want to connect: `app.myalphabet.school`.
    *   Firebase will present you with a verification step and the required DNS records. **Keep this page open!** You will need to copy the values from here. The records will typically include:
        *   A **TXT record** for domain verification (to prove you own `myalphabet.school`).
        *   And either **two A records** OR **one CNAME record**. These point your subdomain to Firebase's global CDN.

---

### **Part 2: GoDaddy DNS Configuration**

Now, you will take the values provided by Firebase and enter them into your GoDaddy DNS settings.

1.  **Log in to GoDaddy**:
    *   Go to your [GoDaddy Domain Portfolio](https://dcc.godaddy.com/domains).

2.  **Select Your Domain**:
    *   Find and click on your domain, `myalphabet.school`.

3.  **Manage DNS**:
    *   On the domain settings page, find and click on **"Manage DNS"** or **"DNS"**. This will take you to the DNS records management page.

4.  **Add the DNS Records from Firebase**:
    *   You will now add the records Firebase gave you in Part 1.
    *   Click the **"Add New Record"** button for each record you need to add.

    **A. Add the Verification TXT Record:**
    *   **Type**: Select `TXT`.
    *   **Name**: In this field, enter `app` (for the `app.myalphabet.school` subdomain).
    *   **Value**: Copy the long `google-site-verification=...` string from the Firebase setup page and paste it here.
    *   **TTL**: You can leave this as the default (usually 1 Hour).
    *   Click **"Save"**.

    **B. Add the Hosting Records (A or CNAME):**
    *   Firebase will provide either A records or a CNAME record. Follow the instructions below for the type of record you see in the Firebase console.

    **If Firebase provides two A records:**
    *   **First A Record:**
        *   **Type**: Select `A`.
        *   **Name**: Enter `app`.
        *   **Value**: Copy the **first** IP address (e.g., `199.36.158.100`) from the Firebase setup page.
        *   **TTL**: Leave as default.
        *   Click **"Save"**.
    *   **Second A Record:**
        *   Click **"Add New Record"** again.
        *   **Type**: Select `A`.
        *   **Name**: Enter `app`.
        *   **Value**: Copy the **second** IP address from the Firebase setup page.
        *   **TTL**: Leave as default.
        *   Click **"Save"**.

    **If Firebase provides one CNAME record:**
    *   **Type**: Select `CNAME`.
    *   **Name**: Enter `app`.
    *   **Value**: Copy the domain name value (e.g., `something.web.app`) from the Firebase setup page.
    *   **TTL**: Leave as default.
    *   Click **"Save"**.

---

### **Part 3: Finalize and Wait**

1.  **Verify in Firebase**:
    *   Go back to the Firebase Hosting setup page you kept open.
    *   Click the **"Verify"** button.

2.  **Propagation Time**:
    *   DNS changes can take some time to propagate across the internet, anywhere from a few minutes to **24-48 hours** in rare cases. Be patient.
    *   Firebase will automatically begin provisioning an SSL certificate for your domain once verification is complete. This process is also automatic and usually takes a few hours.

3.  **Check the Status**:
    *   In the Firebase Hosting dashboard, the status for `app.myalphabet.school` will change from "Needs setup" to "Pending" and finally to **"Connected"**.

Once the status is "Connected", your application will be live at `https://app.myalphabet.school`!
