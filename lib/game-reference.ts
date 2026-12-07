/** Reference/disclosure metadata, separate from gameplay ownership or parity claims. */
export type GameReference = {
  originalTitle: string;
  currentListingTitle: string | null;
  publisher: string | null;
  playStoreUrl: string;
  packageId: string;
  implementationType: string;
  linkBasis: string;
  verificationStatus: string;
  checkedOn: string;
  identityNote: string;
  comparisonScope: string;
  preserved: string[];
  modified: string[];
  notReplicatedOrUnverified: string[];
  evidenceRecords: string[];
  suppliedExport: { sha256: string; bytes: number; exportLabel: string } | null;
};
