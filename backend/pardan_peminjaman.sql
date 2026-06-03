-- SQL Backup untuk Aplikasi Peminjaman Alat Pardan (pardan_peminjaman)
-- Database: pardan_peminjaman

CREATE DATABASE IF NOT EXISTS `pardan_peminjaman`;
USE `pardan_peminjaman`;

-- 1. Tabel Kategori
CREATE TABLE IF NOT EXISTS `kategori` (
  `id_kategori` INT AUTO_INCREMENT PRIMARY KEY,
  `kode_kategori` VARCHAR(50) DEFAULT 'UMUM',
  `nama_kategori` VARCHAR(100) NOT NULL,
  `deskripsi_kategori` TEXT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tabel Users (Peminjam dan Admin)
CREATE TABLE IF NOT EXISTS `users` (
  `id_user` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'Peminjam',
  `no_hp` VARCHAR(20) DEFAULT '-',
  `kelas` VARCHAR(50) DEFAULT '-',
  `jenis_kelamin` VARCHAR(20) DEFAULT 'Laki-laki',
  `status_user` VARCHAR(20) DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tabel Alat
CREATE TABLE IF NOT EXISTS `alat` (
  `id_alat` INT AUTO_INCREMENT PRIMARY KEY,
  `merk` VARCHAR(100) DEFAULT '-',
  `nama_alat` VARCHAR(150) NOT NULL,
  `stok` INT DEFAULT 0,
  `id_kategori` INT DEFAULT NULL,
  `kondisi` VARCHAR(50) DEFAULT 'Baik',
  `lokasi` VARCHAR(100) DEFAULT 'Gudang',
  `deskripsi` TEXT DEFAULT NULL,
  CONSTRAINT `fk_alat_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tabel Peminjaman
CREATE TABLE IF NOT EXISTS `peminjaman` (
  `id_peminjaman` INT AUTO_INCREMENT PRIMARY KEY,
  `id_user` INT DEFAULT NULL,
  `id_alat` INT DEFAULT NULL,
  `jumlah` INT NOT NULL,
  `tanggal_pinjam` DATE NOT NULL,
  `tanggal_kembali` DATE DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'Dipinjam',
  CONSTRAINT `fk_peminjaman_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_peminjaman_alat` FOREIGN KEY (`id_alat`) REFERENCES `alat` (`id_alat`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Tabel Log Aktivitas (UKK Standard)
CREATE TABLE IF NOT EXISTS `log_aktivitas` (
  `id_log` INT AUTO_INCREMENT PRIMARY KEY,
  `id_user` INT DEFAULT NULL,
  `username` VARCHAR(100) DEFAULT NULL,
  `aksi` VARCHAR(100) NOT NULL,
  `keterangan` TEXT NOT NULL,
  `tanggal` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_log_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Data Awal (Dummy & Akun Default)
-- Insert Kategori default jika belum ada
INSERT INTO `kategori` (`id_kategori`, `kode_kategori`, `nama_kategori`, `deskripsi_kategori`) VALUES
(1, 'ELK', 'Elektronik', 'Peralatan elektronik pendukung pembelajaran'),
(2, 'OLR', 'Olahraga', 'Peralatan olahraga'),
(3, 'UMM', 'Umum', 'Peralatan umum lainnya')
ON DUPLICATE KEY UPDATE `id_kategori`=`id_kategori`;

-- Insert Users default (Admin & User) jika belum ada
INSERT INTO `users` (`id_user`, `username`, `password`, `role`, `no_hp`, `kelas`, `jenis_kelamin`, `status_user`) VALUES
(1, 'admin', 'admin', 'Admin', '08123456789', 'Staff', 'Laki-laki', 'Aktif'),
(2, 'user', 'user', 'Peminjam', '08987654321', 'XI-RPL', 'Perempuan', 'Aktif')
ON DUPLICATE KEY UPDATE `id_user`=`id_user`;

-- Insert Alat default jika belum ada
INSERT INTO `alat` (`id_alat`, `nama_alat`, `merk`, `stok`, `id_kategori`, `kondisi`, `lokasi`, `deskripsi`) VALUES
(1, 'Proyektor Epson', 'Epson EB-X400', 5, 1, 'Baik', 'Gudang A', 'Proyektor LCD resolusi XGA'),
(2, 'Bola Basket Molten', 'Molten BG4500', 3, 2, 'Baik', 'Ruang Olahraga', 'Bola basket bahan kulit sintetis size 7'),
(3, 'Kabel HDMI 10m', 'Vention', 8, 1, 'Baik', 'Laci 2 Gudang A', 'Kabel HDMI ke HDMI male 10 meter')
ON DUPLICATE KEY UPDATE `id_alat`=`id_alat`;
