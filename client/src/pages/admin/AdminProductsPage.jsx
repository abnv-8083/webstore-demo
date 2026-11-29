import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { adminService } from '../../services/adminService';
import { showToast } from '../../store/uiSlice';
import SmartImage from '../../components/common/SmartImage';
import AdminSkeleton from '../../components/common/AdminSkeleton';
import Spinner from '../../components/common/Spinner';
import { CATEGORIES } from '../../utils/constants';
import { formatINR } from '../../utils/format';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '26', '28', '30', '32', '34', '36'];

const emptyForm = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  category: 'T-shirts',
  gender: 'Unisex',
  collectionTag: 'Everyday Essentials',
  sku: '',
  stock: '15',
  images: ['/images/products/drop-shoulder-tee.jpg'],
  sizes: ['S', 'M', 'L', 'XL'],
  colors: [{ name: 'Charcoal', hex: '#191816' }],
  featured: false,
  bestseller: false,
  isNewArrival: true,
  fabricCare: '100% Organic Cotton · Machine wash cold.',
  fitNote: 'Relaxed contemporary fit.',
};

const AdminProductsPage = () => {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [newImageUrl, setNewImageUrl] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#4A5240');

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts({ limit: 48, sort: 'newest' });
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      category: product.category,
      gender: product.gender || 'Unisex',
      collectionTag: product.collectionTag || 'Everyday Essentials',
      sku: product.sku,
      stock: String(product.stock),
      images: product.images?.length ? [...product.images] : [],
      sizes: product.sizes?.length ? [...product.sizes] : ['S', 'M', 'L'],
      colors: product.colors?.length ? [...product.colors] : [{ name: 'Charcoal', hex: '#191816' }],
      featured: Boolean(product.featured),
      bestseller: Boolean(product.bestseller),
      isNewArrival: Boolean(product.isNewArrival),
      fabricCare: product.fabricCare || '',
      fitNote: product.fitNote || '',
    });
    setModalOpen(true);
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const res = await adminService.uploadImage(file);
      setForm((prev) => ({ ...prev, images: [...prev.images, res.url] }));
      dispatch(showToast({ message: 'Image uploaded successfully.', type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    } finally {
      setUploading(false);
    }
  };

  const handleToggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const next = exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size];
      return { ...prev, sizes: next };
    });
  };

  const handleAddColor = () => {
    if (!newColorName.trim()) return;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: newColorName.trim(), hex: newColorHex }],
    }));
    setNewColorName('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      dispatch(showToast({ message: 'Add at least one product image.', type: 'error' }));
      return;
    }
    if (form.sizes.length === 0) {
      dispatch(showToast({ message: 'Select at least one size.', type: 'error' }));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        stock: Number(form.stock),
      };
      if (editingId) {
        await adminService.updateProduct(editingId, payload);
        dispatch(showToast({ message: 'Product updated.', type: 'success' }));
      } else {
        await adminService.createProduct(payload);
        dispatch(showToast({ message: 'New product added to catalogue.', type: 'success' }));
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" (${product.sku})?`)) return;
    try {
      await adminService.deleteProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      dispatch(showToast({ message: 'Product removed from catalogue.', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1">
            Catalogue Control
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Products ({products.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-charcoal text-paper px-5 py-3 text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton variant="table" rows={7} />
      ) : (
        <div className="bg-paper border border-hairline overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-linen border-b border-hairline text-muted uppercase tracking-[0.14em]">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Flags</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-ivory/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 aspect-[3/4] bg-linen shrink-0 overflow-hidden">
                        <SmartImage
                          src={product.images?.[0]}
                          alt={product.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-charcoal text-sm">{product.name}</p>
                        <p className="text-muted">{product.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted font-mono">{product.sku}</td>
                  <td className="p-4 text-charcoal">{product.category}</td>
                  <td className="p-4 tabular-nums">
                    <span className="font-medium text-charcoal">{formatINR(product.price)}</span>
                    {product.originalPrice > product.price && (
                      <span className="block text-[11px] text-muted line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                    )}
                  </td>
                  <td className="p-4 tabular-nums">
                    <span
                      className={`px-2 py-0.5 ${
                        product.stock === 0
                          ? 'bg-terracotta/15 text-terracotta'
                          : product.stock <= 5
                          ? 'bg-terracotta/10 text-terracotta'
                          : 'bg-olive/10 text-olive'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {product.featured && (
                        <span className="px-1.5 py-0.5 bg-linen text-[10px] uppercase">Featured</span>
                      )}
                      {product.bestseller && (
                        <span className="px-1.5 py-0.5 bg-olive/15 text-olive text-[10px] uppercase">
                          Bestseller
                        </span>
                      )}
                      {product.isNewArrival && (
                        <span className="px-1.5 py-0.5 bg-charcoal text-paper text-[10px] uppercase">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        aria-label={`Edit ${product.name}`}
                        className="p-1.5 border border-hairline hover:border-charcoal text-charcoal"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="p-1.5 border border-hairline hover:border-terracotta text-terracotta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal/55 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-paper border border-hairline max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline pb-4 mb-6">
              <h2 className="font-serif text-2xl text-charcoal">
                {editingId ? 'Edit Garment' : 'Add New Garment'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-muted hover:text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="AT09-SHR-025"
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Selling Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Original Price (Optional ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>

                <div>
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block uppercase tracking-[0.14em] text-muted mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full bg-ivory border border-hairline px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="border-t border-hairline pt-4">
                <label className="block uppercase tracking-[0.14em] text-muted mb-2">
                  Product Images
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative w-16 aspect-[3/4] bg-linen border border-hairline">
                      <SmartImage src={img} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-charcoal text-paper rounded-full flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-charcoal bg-ivory cursor-pointer hover:bg-linen">
                    {uploading ? <Spinner size="xs" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="flex-1 bg-ivory border border-hairline px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setForm((prev) => ({ ...prev, images: [...prev.images, newImageUrl.trim()] }));
                      setNewImageUrl('');
                    }}
                    className="px-3 py-2 border border-hairline bg-linen hover:border-charcoal"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Sizes */}
              <div className="border-t border-hairline pt-4">
                <label className="block uppercase tracking-[0.14em] text-muted mb-2">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleToggleSize(s)}
                      className={`px-2.5 py-1 border ${
                        form.sizes.includes(s)
                          ? 'bg-charcoal text-paper border-charcoal'
                          : 'bg-ivory text-charcoal border-hairline'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colours */}
              <div className="border-t border-hairline pt-4">
                <label className="block uppercase tracking-[0.14em] text-muted mb-2">
                  Colour Options
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {form.colors.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-ivory border border-hairline"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-hairline"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <X className="w-3 h-3 text-muted" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Colour name (e.g. Olive)"
                    className="flex-1 bg-ivory border border-hairline px-3 py-1.5"
                  />
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-10 h-8 border border-hairline bg-ivory cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="px-3 py-1.5 border border-hairline bg-linen hover:border-charcoal"
                  >
                    Add Colour
                  </button>
                </div>
              </div>

              {/* Flags */}
              <div className="border-t border-hairline pt-4 flex flex-wrap gap-5">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-olive"
                  />
                  <span>Featured Product</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.bestseller}
                    onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
                    className="accent-olive"
                  />
                  <span>Bestseller</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                    className="accent-olive"
                  />
                  <span>New Arrival</span>
                </label>
              </div>

              <div className="pt-4 border-t border-hairline flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-hairline text-xs uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-charcoal text-paper text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors disabled:opacity-50"
                >
                  {saving && <Spinner size="xs" />}
                  <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
