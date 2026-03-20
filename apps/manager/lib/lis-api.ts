/**
 * Semantic re-exports of orval-generated hooks for the LIS service.
 * Maps the numbered suffixes to meaningful domain names.
 *
 * Suffix → Entity:
 *  (none)/0 → Tests
 *  1        → LaboratoryTests (lab-test assignments)
 *  2        → Laboratories
 *  3        → LabTypes
 *  4        → FacilityLabMaps (facility-laboratory-test mappings)
 *  5        → Provinces (reference)
 *  6        → Facilities (reference)
 *  7        → Districts (reference)
 *  8        → OrderStatuses
 */

// ── Types ──────────────────────────────────────────────────────────────────
export type {
  TestResponse,
  CreateTest,
  UpdateTest,
  LaboratoryTestResponse,
  CreateLaboratoryTest,
  UpdateLaboratoryTest,
  LaboratoryResponse,
  CreateLaboratory,
  UpdateLaboratory,
  LabTypeResponse,
  CreateLabType,
  UpdateLabType,
  FacilityLaboratoryMapResponse,
  CreateFacilityLaboratoryMap,
  UpdateFacilityLaboratoryMap,
  ProvinceResponse,
  DistrictResponse,
  FacilityResponse,
  OrderStatusResponse,
  ErrorResponse,
  PagedResponse,
} from "./generated/api";

// ── Query key helpers ──────────────────────────────────────────────────────
export {
  getFindAllQueryKey  as getTestsQueryKey,
  getFindAll1QueryKey as getLaboratoryTestsQueryKey,
  getFindAll2QueryKey as getLaboratoriesQueryKey,
  getFindAll3QueryKey as getLabTypesQueryKey,
  getFindAll4QueryKey as getFacilityLabMapsQueryKey,
  getFindAll5QueryKey as getProvincesQueryKey,
  getFindAll6QueryKey as getFacilitiesQueryKey,
  getFindAll7QueryKey as getDistrictsQueryKey,
  getFindAll8QueryKey as getOrderStatusesQueryKey,
} from "./generated/api";

// ── Tests ──────────────────────────────────────────────────────────────────
export {
  useFindAll  as useGetTests,
  useFindById as useGetTest,
  useCreate   as useCreateTest,
  useUpdate   as useUpdateTest,
  useDelete   as useDeactivateTest,
} from "./generated/api";

// ── Laboratory Tests ───────────────────────────────────────────────────────
export {
  useFindAll1          as useGetLaboratoryTests,
  useFindById1         as useGetLaboratoryTest,
  useCreate1           as useCreateLaboratoryTest,
  useUpdate1           as useUpdateLaboratoryTest,
  useDelete1           as useDeactivateLaboratoryTest,
  useFindByLaboratoryId as useGetTestsByLab,
} from "./generated/api";

// ── Laboratories ───────────────────────────────────────────────────────────
export {
  useFindAll2  as useGetLaboratories,
  useFindById2 as useGetLaboratory,
  useCreate2   as useCreateLaboratory,
  useUpdate2   as useUpdateLaboratory,
  useDelete2   as useDeactivateLaboratory,
} from "./generated/api";

// ── Lab Types ──────────────────────────────────────────────────────────────
export {
  useFindAll3  as useGetLabTypes,
  useFindById3 as useGetLabType,
  useCreate3   as useCreateLabType,
  useUpdate3   as useUpdateLabType,
  useDelete3   as useDeactivateLabType,
} from "./generated/api";

// ── Facility Laboratory Maps ───────────────────────────────────────────────
export {
  useFindAll4        as useGetFacilityLabMaps,
  useFindById4       as useGetFacilityLabMap,
  useCreate4         as useCreateFacilityLabMap,
  useUpdate4         as useUpdateFacilityLabMap,
  useDelete4         as useDeactivateFacilityLabMap,
  useFindByFacilityId as useGetLabMapsByFacility,
} from "./generated/api";

// ── Reference: Provinces ───────────────────────────────────────────────────
export {
  useFindAll5  as useGetProvinces,
  useFindById5 as useGetProvince,
} from "./generated/api";

// ── Reference: Facilities ──────────────────────────────────────────────────
export {
  useFindAll6        as useGetFacilities,
  useFindById6       as useGetFacility,
  useFindByDistrictId as useGetFacilitiesByDistrict,
} from "./generated/api";

// ── Reference: Districts ───────────────────────────────────────────────────
export {
  useFindAll7        as useGetDistricts,
  useFindById7       as useGetDistrict,
  useFindByProvinceId as useGetDistrictsByProvince,
} from "./generated/api";

// ── Order Statuses ─────────────────────────────────────────────────────────
export {
  useFindAll8      as useGetOrderStatuses,
  useFindById8     as useGetOrderStatus,
  useFindByOrderId as useGetOrderStatusesByOrder,
} from "./generated/api";
