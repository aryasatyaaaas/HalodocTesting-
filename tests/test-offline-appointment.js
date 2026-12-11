const { chromium, expect } = require("@playwright/test");

async function main() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");

  const context = browser.contexts()[0];

  const page = context.pages().find((p) => p.url().includes("halodoc.com"));

  if (!page) {
    await browser.close();
    throw new Error("Tab Halodoc tidak ditemukan.");
  }

  try {
    console.log("Current URL:", page.url());

    console.log("Step 1: Opening Offline Appointment...");

    const offlineAppointment = page.locator(".hd-base-horizontal-card").filter({
      has: page
        .getByTestId("horizontal-card-title")
        .filter({ hasText: "Buat Janji Offline" }),
    });

    await offlineAppointment.waitFor({
      state: "visible",
      timeout: 30000,
    });

    await offlineAppointment.click();

    await page.waitForTimeout(2000);

    await page.screenshot({
      path: "evidence/TS04-01-offline-appointment.png",
      fullPage: true,
    });

    console.log("Offline Appointment page opened.");

    console.log("Step 2: Selecting specialty Sp. Jiwa...");

    const specialty = page
      .locator("#service-title")
      .filter({ hasText: "Sp. Jiwa" });

    await specialty.waitFor({
      state: "visible",
      timeout: 30000,
    });

    await specialty.click();

    await page.waitForTimeout(2000);

    await page.screenshot({
      path: "evidence/TS04-02-specialty-selection.png",
      fullPage: true,
    });

    console.log("Specialty selected: Sp. Jiwa");

    console.log("Step 3: Finding selected doctor...");

    const doctorCard = page.locator(".doctor-appointment-card").filter({
      hasText: "dr. Agnes Martaulina Haloho, Sp.KJ",
    });

    await doctorCard.waitFor({
      state: "visible",
      timeout: 30000,
    });

    const doctorName = await doctorCard
      .locator(".doctor-appointment-card__name")
      .innerText();

    const facilityName = await doctorCard
      .locator(".doctor-appointment-card__location-name")
      .innerText();

    console.log("Doctor:", doctorName.trim());
    console.log("Facility:", facilityName.trim());

    await page.screenshot({
      path: "evidence/TS04-03-doctor-selection.png",
      fullPage: true,
    });

    console.log("Step 4: Clicking doctor appointment button...");

    const doctorAppointmentButton = doctorCard.getByRole("button", {
      name: "Buat janji",
    });

    await doctorAppointmentButton.click();

    await page.waitForTimeout(2000);

    console.log("Doctor appointment page opened.");

    console.log("Step 5: Selecting appointment date...");

    const scheduleContainer = page.locator(".schedule-container");

    await scheduleContainer.waitFor({
      state: "visible",
      timeout: 30000,
    });

    const appointmentDate = scheduleContainer
      .locator(".hd-base-schedule-dates__option")
      .filter({ hasText: "15 Des" });

    await appointmentDate.waitFor({
      state: "visible",
      timeout: 15000,
    });

    await appointmentDate.click();

    console.log("Appointment date selected: 15 Des");

    console.log("Step 6: Selecting appointment time...");

    const appointmentTime = scheduleContainer
      .locator('[datatestid="chip-tile"]')
      .filter({ hasText: "14:00" });

    await appointmentTime.waitFor({
      state: "visible",
      timeout: 15000,
    });

    await appointmentTime.click();

    console.log("Appointment time selected: 14:00");

    await page.screenshot({
      path: "evidence/TS04-04-schedule-selection.png",
      fullPage: true,
    });

    console.log("Step 7: Clicking final appointment button...");

    const finalAppointmentButton = page
      .getByRole("button", { name: /^Buat Janji$/i })
      .last();

    await finalAppointmentButton.waitFor({
      state: "visible",
      timeout: 15000,
    });

    await finalAppointmentButton.click();

    await page.waitForTimeout(2000);

    console.log("Appointment button clicked.");

    await page.screenshot({
      path: "evidence/TS04-05-patient-details.png",
      fullPage: true,
    });

    console.log("Patient details screenshot saved.");

    console.log("Current URL:", page.url());

    console.log("TS04 appointment flow completed.");
    console.log("Stopped before payment or final booking confirmation.");
  } catch (error) {
    console.error("Testing failed:", error);

    await page
      .screenshot({
        path: "evidence/TS04-error.png",
        fullPage: true,
      })
      .catch(() => {});
  } finally {
    await browser.close();
  }
}

main().catch(console.error);
