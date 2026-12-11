
const { chromium, expect } = require("@playwright/test");

(async () => {
    let browser;

    try {
        browser = await chromium.connectOverCDP("http://localhost:9222");

        const context = browser.contexts()[0];
        const page = context.pages().find((p) =>
            p.url().includes("halodoc.com")
        );

        if (!page) {
            throw new Error("Halodoc tab not found.");
        }

        console.log("--------------------------------");
        console.log("TS06 SEARCH DOCTOR TEST");
        console.log("--------------------------------");

        console.log("Step 1: Opening Halodoc website...");

        await page.goto("https://www.halodoc.com/", {
            waitUntil: "domcontentloaded"
        });

        await page.waitForTimeout(3000);

        console.log("Step 2: Clicking Chat dengan Dokter...");

        const chatDoctorCard = page
            .locator(".hd-base-horizontal-card")
            .filter({
                has: page.getByTestId("horizontal-card-title")
                    .filter({ hasText: "Chat dengan Dokter" })
            });

        await expect(chatDoctorCard).toBeVisible({
            timeout: 15000
        });

        await chatDoctorCard.click();
        await page.waitForTimeout(3000);

        console.log("Chat dengan Dokter page opened.");

        console.log("Step 3: Selecting specialty Spesialis Anak...");

        const specialtyCard = page
            .locator("#service-title")
            .filter({ hasText: "Spesialis Anak" });

        await expect(specialtyCard).toBeVisible({
            timeout: 15000
        });

        await specialtyCard.click();
        await page.waitForTimeout(3000);

        console.log("Specialty selected: Spesialis Anak");

        await page.screenshot({
            path: "evidence/TS06-01-specialty-selection.png",
            fullPage: true
        });

        console.log("Step 4: Verifying doctor list...");

        const doctorCards = page.locator(
            '[datatestid="doctor-listing-card"]'
        );

        await expect(doctorCards.first()).toBeVisible({
            timeout: 20000
        });

        const doctorCount = await doctorCards.count();

        if (doctorCount === 0) {
            throw new Error(
                "No doctors found for Spesialis Anak."
            );
        }

        const pediatricDoctors = doctorCards.filter({
            has: page.getByTestId("doctor-card-v2-speciality-text")
                .filter({ hasText: "Sp. Anak" })
        });

        const matchingDoctorCount = await pediatricDoctors.count();

        console.log(`Total doctors displayed: ${doctorCount}`);
        console.log(`Doctors matching Sp. Anak: ${matchingDoctorCount}`);

        expect(matchingDoctorCount).toBeGreaterThan(0);

        await page.screenshot({
            path: "evidence/TS06-02-doctor-list.png",
            fullPage: true
        });

        console.log("Doctor list verification: PASSED");

        console.log("Step 5: Selecting one doctor...");

        const selectedDoctor = pediatricDoctors.first();

        const doctorName = (
            await selectedDoctor
                .getByTestId("horizontal-card-title")
                .innerText()
        ).trim();

        const doctorSpecialty = (
            await selectedDoctor
                .getByTestId("doctor-card-v2-speciality-text")
                .innerText()
        ).trim();

        console.log(`Selected doctor: ${doctorName}`);
        console.log(`Specialty: ${doctorSpecialty}`);

        await expect(
            selectedDoctor.getByTestId(
                "doctor-card-v2-speciality-text"
            )
        ).toHaveText(/Sp\. Anak/);

        console.log("Step 6: Clicking Chat button...");

        const chatButton = selectedDoctor.getByTestId(
            "make-appointment-btn"
        );

        await expect(chatButton).toBeVisible();
        await expect(chatButton).toBeEnabled();

        await chatButton.click();
        await page.waitForTimeout(3000);

        await page.screenshot({
            path: "evidence/TS06-03-doctor-chat.png",
            fullPage: true
        });

        console.log("Chat button clicked.");

        console.log("--------------------------------");
        console.log("TS06 SEARCH DOCTOR TEST RESULT");
        console.log("--------------------------------");
        console.log("Specialty: Spesialis Anak");
        console.log(`Doctors displayed: ${doctorCount}`);
        console.log(`Matching doctors: ${matchingDoctorCount}`);
        console.log(`Selected doctor: ${doctorName}`);
        console.log("Doctor search: PASSED");
        console.log("Evidence screenshots saved.");
        console.log("TS06 testing completed.");
        console.log("--------------------------------");

    } catch (error) {
        console.error("TS06 SEARCH DOCTOR TEST FAILED");
        console.error(error);

        if (browser) {
            const context = browser.contexts()[0];
            const page = context.pages().find((p) =>
                p.url().includes("halodoc.com")
            );

            if (page) {
                await page.screenshot({
                    path: "evidence/TS06-error.png",
                    fullPage: true
                });
            }
        }

    } finally {
        if (browser) {
            await browser.close();
        }
    }
})();
