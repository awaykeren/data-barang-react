import { useEffect, useMemo } from 'react';

// Satu kolom input beserta pesan error validasinya
function Field({ label, name, type = 'text', form, errors, onChange, className, help, ...rest }) {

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

            {help && (
                <div className="form-text">
                    {help}
                </div>
            )}
        </div>
    );
}

function BarangForm({
    form,
    errors,
    kategori,
    fileKey,
    onChange,
    onSubmit,
    isEdit,
    saving,
    onCancel
}) {

    const fieldProps = { form, errors, onChange };

    // Pratinjau foto yang baru dipilih (belum di-upload)
    const preview = useMemo(
        () => (form.foto ? URL.createObjectURL(form.foto) : null),
        [form.foto]
    );

    // Bebaskan memori URL pratinjau saat foto diganti
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const fotoTampil = preview
        || (!form.hapus_foto ? form.foto_url : null);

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
                            label={isEdit ? 'Stok' : 'Stok Awal'}
                            name="stok"
                            type="number"
                            min="0"
                            // Setelah barang dibuat, stok hanya berubah lewat menu Transaksi
                            disabled={isEdit}
                            help={isEdit ? 'Ubah lewat menu Transaksi' : null}
                        />

                    </div>

                    <div className="row align-items-start">
                        <div className="col-md-5 mb-3">
                            <label className="form-label" htmlFor="foto">
                                Foto Barang
                                <small className="text-muted"> (jpg, png, webp, maks. 2 MB)</small>
                            </label>
                            <input
                                // Input file tidak bisa dikosongkan lewat value.
                                // key berubah saat form direset -> input dibuat ulang dan kosong.
                                key={fileKey}
                                id="foto"
                                type="file"
                                name="foto"
                                accept="image/jpeg,image/png,image/webp"
                                className={`form-control ${errors.foto ? 'is-invalid' : ''}`}
                                onChange={onChange}
                            />
                            {errors.foto && (
                                <div className="invalid-feedback">
                                    {errors.foto[0]}
                                </div>
                            )}

                            {isEdit && form.foto_url && !form.foto && (
                                <div className="form-check mt-2">
                                    <input
                                        id="hapus_foto"
                                        type="checkbox"
                                        name="hapus_foto"
                                        className="form-check-input"
                                        checked={form.hapus_foto}
                                        onChange={onChange}
                                    />
                                    <label className="form-check-label" htmlFor="hapus_foto">
                                        Hapus foto yang sekarang
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="col-md-3 mb-3">
                            {fotoTampil && (
                                <img
                                    src={fotoTampil}
                                    alt="Pratinjau foto barang"
                                    className="img-thumbnail"
                                    style={{ maxHeight: '120px' }}
                                />
                            )}
                        </div>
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
