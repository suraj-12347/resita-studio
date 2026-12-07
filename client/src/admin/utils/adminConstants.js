export const ADMIN_NAV=[
{label:"Overview",items:[{label:"Dashboard",path:"/admin",icon:"LayoutDashboard"},{label:"Sales",path:"/admin/sales",icon:"ChartNoAxesCombined"}]},
{label:"Catalogue",items:[{label:"Products",path:"/admin/products",icon:"Package"},{label:"Add product",path:"/admin/products/new",icon:"PackagePlus"},{label:"Categories",path:"/admin/categories",icon:"PanelsTopLeft"}]},
{label:"Operations",items:[{label:"Orders",path:"/admin/orders",icon:"ShoppingBag"},{label:"Inventory",path:"/admin/inventory",icon:"Boxes"},{label:"Coupons",path:"/admin/coupons",icon:"TicketPercent"}]},
{label:"Customers",items:[{label:"Customers",path:"/admin/customers",icon:"Users"},{label:"Reviews",path:"/admin/reviews",icon:"Star"}]},
{label:"System",items:[{label:"Email diagnostics",path:"/admin/notifications/email",icon:"Mail"}]}];
export const ORDER_STATUSES=["confirmed","processing","shipped","out_for_delivery","delivered","returned"];
export const MOVEMENT_TYPES=["stock_in","stock_out","order_placed","order_cancelled","return","damaged","adjustment"];
