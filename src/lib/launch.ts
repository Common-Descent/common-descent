// Set STOREFRONT_MODE=store and redeploy to restore the catalog and its navigation.
export const launchOnly = process.env.STOREFRONT_MODE !== 'store'
