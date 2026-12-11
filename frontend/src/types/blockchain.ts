export interface GenesisData {
  type: 'GENESIS';
  message: string;
}

export interface GradePayload {
  type: 'GRADE';
  nim: string;
  nama_mahasiswa: string;
  kode_mk: string;
  mata_kuliah: string;
  sks: number;
  semester: string;
  nilai_angka: number;
  nilai_huruf: string;
  dosen: string;
}

export type BlockData = GenesisData | GradePayload;

export interface BlockValidationEntry {
  index: number;
  is_valid: boolean;
  stored_hash: string;
  computed_hash: string;
  reasons: string[];
}

export interface ChainValidation {
  is_valid: boolean;
  difficulty: number;
  total_blocks: number;
  invalid_count: number;
  invalid_indices: number[];
  blocks: BlockValidationEntry[];
}

export interface BlockItem {
  index: number;
  timestamp: string;
  data: BlockData;
  previous_hash: string;
  nonce: number;
  hash: string;
  is_valid: boolean;
  computed_hash: string;
  reasons: string[];
}

export interface GradeRecord extends GradePayload {
  block_index: number;
  timestamp: string;
  hash: string;
  computed_hash: string;
  nonce: number;
  is_valid: boolean;
  reasons: string[];
}

export interface ChainResponse {
  validation: ChainValidation;
  blocks: BlockItem[];
  grades: GradeRecord[];
}

export interface NewGradeInput {
  nim: string;
  nama_mahasiswa: string;
  kode_mk: string;
  mata_kuliah: string;
  sks: number;
  semester: string;
  nilai_angka: number;
  dosen: string;
}

export interface AddGradeResponse {
  message: string;
  block: {
    index: number;
    timestamp: string;
    data: GradePayload;
    previous_hash: string;
    nonce: number;
    hash: string;
  };
  mining_ms: number;
}

export interface VerifiedRecord extends GradeRecord {
  previous_hash: string;
}

export interface VerifyResponse {
  query: string;
  chain_valid: boolean;
  found: boolean;
  records: VerifiedRecord[];
}

export interface TamperInfo {
  index: number;
  old_nilai: string;
  new_nilai: string;
  stored_hash: string;
  computed_hash: string;
}

export interface TamperResponse {
  message: string;
  tamper_info: TamperInfo;
  validation: ChainValidation;
}

export interface ActionMessageResponse {
  message: string;
  validation: ChainValidation;
}

export type DashboardTab = 'grades' | 'verify' | 'explorer' | 'tamper';
