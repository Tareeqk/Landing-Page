import { useEffect } from "react"
import { Helmet } from "react-helmet-async"
import { isMobileDevice, storeUrlForDevice } from "../utils/appStore"

// Short link for QR codes and shares: https://tareeqk.ae/get-app
// Phones/tablets go straight to the customer app in the right store (App Store
// on Apple, Google Play otherwise). Desktop visitors can't install anything,
// so they get the /download page. replace() keeps this URL out of history so
// Back doesn't bounce the visitor into the redirect again.
export default function GetApp() {
  useEffect(() => {
    window.location.replace(isMobileDevice() ? storeUrlForDevice() : "/en/download/")
  }, [])

  return (
    <Helmet>
      <meta name="robots" content="noindex, nofollow" />
      <title>Tareeqk</title>
    </Helmet>
  )
}
