import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import PageHeader from "../components/common/PageHeader";
import { ErrorBox, Loading } from "../components/common/Feedback";
import { slugify } from "../utils/adminHelpers";
const blank = {
  name: "",
  slug: "",
  sku: "",
  description: "",
  shortDescription: "",
  category: "",
  subcategory: "",
  price: "",
  compareAtPrice: "",
  costPrice: "",
  stock: 0,
  lowStockThreshold: 5,
  hasVariants: false,
  variants: [],
  customizationOptions: [],
  tags: "",
  materials: "",
  weightInGrams: "",
  isCustomizable: false,
  isFeatured: false,
  isActive: true,
  isPublished: false,
  imageUrls: "",
};
const variant = () => ({
  name: "",
  sku: "",
  price: "",
  compareAtPrice: "",
  stock: 0,
  attributes: "",
  isActive: true,
});
const custom = () => ({
  name: "",
  type: "text",
  required: false,
  options: "",
  maxLength: "",
});
export default function ProductForm() {
  const { productId } = useParams(),
    editing = !!productId,
    nav = useNavigate();
  const [f, setF] = useState(blank),
    [cats, setCats] = useState([]),
    [files, setFiles] = useState([]),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(editing),
    [error, setError] = useState("");
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  useEffect(() => {
    api
      .get("/categories/admin/all?page=1&limit=100")
      .then((r) => setCats(r.data?.items || []))
      .catch((e) => setError(e.message));
    if (editing)
      api
        .get(`/products/${productId}`)
        .then((r) => {
          const p = r.data || {};
          setF({
            ...blank,
            ...p,
            category:
              typeof p.category === "object"
                ? p.category?._id || p.category?.id
                : p.category,
            subcategory:
              typeof p.subcategory === "object"
                ? p.subcategory?._id || p.subcategory?.id
                : p.subcategory,
            variants: (p.variants || []).map((v) => ({
              ...v,
              attributes: Object.entries(v.attributes || {})
                .map(([k, x]) => `${k}:${x}`)
                .join(","),
            })),
            customizationOptions: (p.customizationOptions || []).map((v) => ({
              ...v,
              options: (v.options || []).join(","),
            })),
            tags: (p.tags || []).join(", "),
            materials: (p.materials || []).join(", "),
            imageUrls: (p.images || []).map((x) => x.url).join("\n"),
          });
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
  }, [productId]);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const variants = f.variants.map((v) => ({
      name: v.name,
      sku: v.sku || undefined,
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice === "" ? null : Number(v.compareAtPrice),
      stock: Number(v.stock),
      isActive: !!v.isActive,
      attributes: Object.fromEntries(
        v.attributes
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => {
            const i = x.indexOf(":");
            return i < 0
              ? [x, ""]
              : [x.slice(0, i).trim(), x.slice(i + 1).trim()];
          }),
      ),
    }));
    const options = f.customizationOptions.map((o) => ({
      name: o.name,
      type: o.type,
      required: !!o.required,
      options:
        o.type === "select"
          ? o.options
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
          : [],
      maxLength: o.maxLength ? Number(o.maxLength) : null,
    }));
    const images = f.imageUrls
      .split("\n")
      .map((url, i) => ({
        url: url.trim(),
        alt: f.name,
        isPrimary: i === 0,
        displayOrder: i,
      }))
      .filter((x) => x.url);
    if (images.length > 5) {
      setError("A product can have a maximum of 5 images.");
      setBusy(false);
      return;
    }
    const body = {
      name: f.name,
      slug: f.slug,
      sku: f.sku,
      description: f.description,
      shortDescription: f.shortDescription,
      category: f.category,
      subcategory: f.subcategory || null,
      price: Number(f.price),
      compareAtPrice: f.compareAtPrice === "" ? null : Number(f.compareAtPrice),
      costPrice: f.costPrice === "" ? null : Number(f.costPrice),
      stock: Number(f.stock),
      lowStockThreshold: Number(f.lowStockThreshold),
      hasVariants: f.hasVariants,
      variants,
      customizationOptions: options,
      tags: f.tags
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      materials: f.materials
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      weightInGrams: f.weightInGrams === "" ? null : Number(f.weightInGrams),
      isCustomizable: f.isCustomizable,
      isFeatured: f.isFeatured,
      isActive: f.isActive,
      isPublished: f.isPublished,
      images,
    };
    try {
      if (files.length) {
        if (
          f.hasVariants ||
          f.isCustomizable ||
          body.tags.length ||
          body.materials.length
        )
          throw Error(
            "Backend multipart validation currently accepts uploaded product images but does not parse JSON arrays for variants, customisation, tags or materials. Remove selected files and save using image URLs for this product.",
          );
        const fd = new FormData();
        Object.entries(body).forEach(([k, v]) => {
          if (
            [
              "images",
              "variants",
              "customizationOptions",
              "tags",
              "materials",
            ].includes(k)
          )
            return;
          if (v !== null && v !== undefined) fd.append(k, String(v));
        });
        fd.append(
          "imageMetadata",
          JSON.stringify(
            files.map((x, i) => ({
              alt: x.name,
              isPrimary: i === 0,
              displayOrder: i,
            })),
          ),
        );
        files.forEach((x) => fd.append("images", x));
        if (editing) await api.patch(`/products/${productId}`, fd);
        else await api.post("/products", fd);
      } else {
        if (editing) await api.patch(`/products/${productId}`, body);
        else await api.post("/products", body);
      }
      nav("/admin/products", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  if (loading) return <Loading label="Loading product..." />;
  return (
    <>
      <PageHeader
        title={editing ? "Edit product" : "Add product"}
        description="Complete product information, pricing, stock and catalogue options."
        action={
          <Link className="ad-secondary-button" to="/admin/products">
            <ArrowLeft size={15} /> Products
          </Link>
        }
      />
      <ErrorBox error={error} />
      <form className="ad-form-page" onSubmit={save}>
        <section className="ad-panel">
          <h2>Basic information</h2>
          <div className="ad-form-grid">
            <label className="ad-field">
              <span>Name *</span>
              <input
                className="ad-input"
                required
                minLength="2"
                maxLength="150"
                value={f.name}
                onChange={(e) =>
                  setF((p) => ({
                    ...p,
                    name: e.target.value,
                    slug: p.slug || slugify(e.target.value),
                  }))
                }
              />
            </label>
            <label className="ad-field">
              <span>Slug *</span>
              <input
                className="ad-input"
                required
                value={f.slug}
                onChange={(e) => set("slug", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span>SKU *</span>
              <input
                className="ad-input"
                required
                value={f.sku}
                onChange={(e) => set("sku", e.target.value.toUpperCase())}
              />
            </label>
            <label className="ad-field">
              <span>Category *</span>
              <select
                className="ad-input"
                required
                value={f.category}
                onChange={(e) => set("category", e.target.value)}
              >
                <option value="">Select category</option>
                {cats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="ad-field">
              <span>Subcategory</span>
              <select
                className="ad-input"
                value={f.subcategory || ""}
                onChange={(e) => set("subcategory", e.target.value)}
              >
                <option value="">None</option>
                {cats
                  .filter(
                    (c) =>
                      String(c.parentCategory?.id || c.parentCategory || "") ===
                      String(f.category),
                  )
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="ad-field">
              <span>Short description</span>
              <input
                className="ad-input"
                maxLength="300"
                value={f.shortDescription}
                onChange={(e) => set("shortDescription", e.target.value)}
              />
            </label>
            <label className="ad-field ad-full">
              <span>Description * (minimum 10 characters)</span>
              <textarea
                className="ad-input"
                rows="5"
                minLength="10"
                required
                value={f.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </label>
          </div>
        </section>
        <section className="ad-panel">
          <h2>Pricing & stock</h2>
          <div className="ad-form-grid">
            {[
              ["price", "Selling price (₹) *"],
              ["compareAtPrice", "Compare-at price (₹)"],
              ["costPrice", "Cost price (₹) · private"],
              ["stock", "Stock"],
              ["lowStockThreshold", "Low stock threshold"],
              ["weightInGrams", "Weight (grams)"],
            ].map(([k, l]) => (
              <label className="ad-field" key={k}>
                <span>{l}</span>
                <input
                  className="ad-input"
                  type="number"
                  min="0"
                  step="0.01"
                  required={k === "price"}
                  disabled={k === "stock" && f.hasVariants}
                  value={f[k] ?? ""}
                  onChange={(e) => set(k, e.target.value)}
                />
              </label>
            ))}
          </div>
        </section>
        <section className="ad-panel">
          <h2>Images</h2>
          <label className="ad-field">
            <span>Image URLs (one per line)</span>
            <textarea
              className="ad-input"
              rows="3"
              value={f.imageUrls}
              onChange={(e) => set("imageUrls", e.target.value)}
              placeholder="https://example.com/product.webp"
            />
          </label>
          <label className="ad-field">
            <span>Upload image files (max 5, 5 MB each)</span>
            <input
              className="ad-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={(e) =>
                setFiles(Array.from(e.target.files || []).slice(0, 5))
              }
            />
          </label>
          {files.length > 0 && (
            <p className="ad-help-warning">
              {files.length} file(s) selected. Uploading new images replaces the
              product's image list on update.
            </p>
          )}
          <p className="ad-help">
            The current backend accepts image URLs in JSON. Multipart image
            uploads are supported for products without
            variants/customisation/tag/material arrays because the backend does
            not parse those JSON arrays from multipart fields yet.
          </p>
        </section>
        <section className="ad-panel">
          <div className="ad-panel-heading">
            <h2>Variants</h2>
            <label className="ad-switch">
              <input
                type="checkbox"
                checked={f.hasVariants}
                onChange={(e) => set("hasVariants", e.target.checked)}
              />{" "}
              Has variants
            </label>
          </div>
          {f.hasVariants && (
            <>
              {f.variants.map((v, i) => (
                <div className="ad-repeater" key={i}>
                  <div className="ad-panel-heading">
                    <b>Variant {i + 1}</b>
                    <button
                      type="button"
                      className="ad-icon-button"
                      onClick={() =>
                        set(
                          "variants",
                          f.variants.filter((_, n) => n !== i),
                        )
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="ad-form-grid">
                    {[
                      ["name", "Name"],
                      ["sku", "SKU"],
                      ["price", "Price"],
                      ["compareAtPrice", "Compare price"],
                      ["stock", "Stock"],
                      ["attributes", "Attributes key:value, comma separated"],
                    ].map(([k, l]) => (
                      <label className="ad-field" key={k}>
                        <span>{l}</span>
                        <input
                          className="ad-input"
                          required={k === "name" || k === "price"}
                          type={
                            ["price", "compareAtPrice", "stock"].includes(k)
                              ? "number"
                              : "text"
                          }
                          min="0"
                          value={v[k] ?? ""}
                          onChange={(e) =>
                            set(
                              "variants",
                              f.variants.map((x, n) =>
                                n === i ? { ...x, [k]: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="ad-secondary-button"
                onClick={() => set("variants", [...f.variants, variant()])}
              >
                <Plus size={15} /> Add variant
              </button>
            </>
          )}
        </section>
        <section className="ad-panel">
          <div className="ad-panel-heading">
            <h2>Customisation options</h2>
            <label className="ad-switch">
              <input
                type="checkbox"
                checked={f.isCustomizable}
                onChange={(e) => set("isCustomizable", e.target.checked)}
              />{" "}
              Customizable
            </label>
          </div>
          {f.isCustomizable && (
            <>
              {f.customizationOptions.map((o, i) => (
                <div className="ad-repeater" key={i}>
                  <div className="ad-form-grid">
                    <label className="ad-field">
                      <span>Name</span>
                      <input
                        className="ad-input"
                        value={o.name}
                        onChange={(e) =>
                          set(
                            "customizationOptions",
                            f.customizationOptions.map((x, n) =>
                              n === i ? { ...x, name: e.target.value } : x,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="ad-field">
                      <span>Type</span>
                      <select
                        className="ad-input"
                        value={o.type}
                        onChange={(e) =>
                          set(
                            "customizationOptions",
                            f.customizationOptions.map((x, n) =>
                              n === i ? { ...x, type: e.target.value } : x,
                            ),
                          )
                        }
                      >
                        <option value="text">Text</option>
                        <option value="image">Image</option>
                        <option value="select">Select</option>
                      </select>
                    </label>
                    {o.type === "select" && (
                      <label className="ad-field">
                        <span>Options, comma separated</span>
                        <input
                          className="ad-input"
                          value={o.options}
                          onChange={(e) =>
                            set(
                              "customizationOptions",
                              f.customizationOptions.map((x, n) =>
                                n === i ? { ...x, options: e.target.value } : x,
                              ),
                            )
                          }
                        />
                      </label>
                    )}
                    <label className="ad-field">
                      <span>Max length</span>
                      <input
                        className="ad-input"
                        type="number"
                        min="1"
                        max="1000"
                        value={o.maxLength || ""}
                        onChange={(e) =>
                          set(
                            "customizationOptions",
                            f.customizationOptions.map((x, n) =>
                              n === i ? { ...x, maxLength: e.target.value } : x,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="ad-switch">
                      <input
                        type="checkbox"
                        checked={o.required}
                        onChange={(e) =>
                          set(
                            "customizationOptions",
                            f.customizationOptions.map((x, n) =>
                              n === i
                                ? { ...x, required: e.target.checked }
                                : x,
                            ),
                          )
                        }
                      />{" "}
                      Required
                    </label>
                  </div>
                  <button
                    type="button"
                    className="ad-text-button"
                    onClick={() =>
                      set(
                        "customizationOptions",
                        f.customizationOptions.filter((_, n) => n !== i),
                      )
                    }
                  >
                    Remove option
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ad-secondary-button"
                onClick={() =>
                  set("customizationOptions", [
                    ...f.customizationOptions,
                    custom(),
                  ])
                }
              >
                <Plus size={15} /> Add customisation option
              </button>
            </>
          )}
        </section>
        <section className="ad-panel">
          <h2>Search & visibility</h2>
          <div className="ad-form-grid">
            <label className="ad-field">
              <span>Tags (comma separated)</span>
              <input
                className="ad-input"
                value={f.tags}
                onChange={(e) => set("tags", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span>Materials (comma separated)</span>
              <input
                className="ad-input"
                value={f.materials}
                onChange={(e) => set("materials", e.target.value)}
              />
            </label>
          </div>
          <div className="ad-toggle-grid">
            {[
              ["isFeatured", "Featured"],
              ["isActive", "Active"],
              ["isPublished", "Published"],
            ].map(([k, l]) => (
              <label className="ad-switch" key={k}>
                <input
                  type="checkbox"
                  checked={!!f[k]}
                  onChange={(e) => set(k, e.target.checked)}
                />
                {l}
              </label>
            ))}
          </div>
        </section>
        <div className="ad-form-actions">
          <Link className="ad-secondary-button" to="/admin/products">
            Cancel
          </Link>
          <button className="ad-primary-button" disabled={busy}>
            {busy ? "Saving..." : editing ? "Save product" : "Create product"}
          </button>
        </div>
      </form>
    </>
  );
}
