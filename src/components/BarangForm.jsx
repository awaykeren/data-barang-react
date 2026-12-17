// Satu kolom input beserta pesan error validasinya
function Field({ label, name, type = 'text', form, errors, onChange, className, ...rest }) {

    const error = errors[name]?.[0];

    return (
        <div className={`${className} mb-3`}>
            <label className="form-label" htmlFor={name}>
                {label}
            </label>

            <input
                id={name}
                type={type}
                name={name}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                value={form[name]}
                onChange={onChange}
                {...rest}
            />

            {error && (
                <div className="invalid-feedback">
                    {error}
                </div>
            )}
        </div>
    );
}

function BarangForm({
    form,
    errors,
    kategori,
    onChange,
    onSubmit,
    isEdit,
    saving,
    onCancel
}) {

    const fieldProps = { form, errors, onChange };

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">
                    {isEdit ? 'Edit Barang' : 'Tambah Barang'}
                </h5>
            </div>

            <div className="card-body">
                <form onSubmit={onSubmit} noValidate>
                    <div className="row">

                        <Field
                            {...fieldProps}
                            className="col-md-2"
                            label="Kode Barang"
                            name="kode"
                        />

                        <Field
                            {...fieldProps}
                            className="col-md-3"
                            label="Nama Barang"
                            name="nama"
                        />

                        <div className="col-md-3 mb-3">
                            <label className="form-label" htmlFor="kategori_id">
                                Kategori
                            </label>
                            <select
                                id="kategori_id"
                                name="kategori_id"
                                className={`form-select ${errors.kategori_id ? 'is-invalid' : ''}`}
                                value={form.kategori_id}
                                onChange={onChange}
                            >
                                <option value="">Tanpa kategori</option>
                                {kategori.map((k) => (
                                    <option key={k.id} value={k.id}>
                                        {k.nama}
                                    </option>
                                ))}
                            </select>
                            {errors.kategori_id && (
                                <div className="invalid-feedback">
                                    {errors.kategori_id[0]}
                                </div>
                            )}
                        </div>

                        <Field
                            {...fieldProps}
                            className="col-md-2"
                            label="Harga"
                            name="harga"
                            type="number"
                            min="0"
                        />

                        <Field
                            {...fieldProps}
                            className="col-md-2"
                            label="Stok"
                            name="stok"
                            type="number"
                            min="0"
                        />

                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary me-2"
                        disabled={saving}
                    >
                        {saving
                            ? 'Menyimpan...'
                            : isEdit
                                ? 'Update Barang'
                                : 'Simpan Barang'
                        }
                    </button>

                    {isEdit && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onCancel}
                        >
                            Batal
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
}

export default BarangForm;
