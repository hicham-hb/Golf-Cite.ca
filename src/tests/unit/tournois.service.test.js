import { describe, it, expect, vi, beforeEach } from "vitest";
import TournoisService from "../../modules/tournois/tournois.service.js";
import TournoisRepo from "../../modules/tournois/tournois.repository.js";
import { tournoiToVM } from "../../modules/tournois/tournois.vm.js";

vi.mock("../../modules/tournois/tournois.repository.js", () => ({
  default: {
    list: vi.fn(),
    listOpen: vi.fn(),
    create: vi.fn(),
    setOpen: vi.fn(),
    update: vi.fn(),
    deleteById: vi.fn(),
  },
}));

vi.mock("../../modules/tournois/tournois.vm.js", () => ({
  tournoiToVM: vi.fn(),
}));

describe("TournoisService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listVM", () => {
    it("retourne les tournois transformés en VM", async () => {
      const rows = [
        { id: 1, nom: "Golf Ottawa" },
        { id: 2, nom: "Golf Toronto" },
      ];

      TournoisRepo.list.mockResolvedValue(rows);

      tournoiToVM
        .mockReturnValueOnce({ id: 1, nom: "Golf Ottawa VM" })
        .mockReturnValueOnce({ id: 2, nom: "Golf Toronto VM" });

      const result = await TournoisService.listVM();

      expect(TournoisRepo.list).toHaveBeenCalled();
      expect(tournoiToVM).toHaveBeenCalledWith(rows[0], false);
      expect(tournoiToVM).toHaveBeenCalledWith(rows[1], false);
      expect(result).toEqual([
        { id: 1, nom: "Golf Ottawa VM" },
        { id: 2, nom: "Golf Toronto VM" },
      ]);
    });

    it("filtre les valeurs nulles retournées par tournoiToVM", async () => {
      const rows = [
        { id: 1, nom: "Golf Ottawa" },
        { id: 2, nom: "Golf Toronto" },
      ];

      TournoisRepo.list.mockResolvedValue(rows);

      tournoiToVM
        .mockReturnValueOnce({ id: 1, nom: "Golf Ottawa VM" })
        .mockReturnValueOnce(null);

      const result = await TournoisService.listVM(true);

      expect(tournoiToVM).toHaveBeenCalledWith(rows[0], true);
      expect(tournoiToVM).toHaveBeenCalledWith(rows[1], true);
      expect(result).toEqual([{ id: 1, nom: "Golf Ottawa VM" }]);
    });
  });

  describe("listOpen", () => {
    it("retourne les tournois ouverts", async () => {
      const tournois = [{ id: 1, nom: "Golf Ottawa" }];
      TournoisRepo.listOpen.mockResolvedValue(tournois);

      const result = await TournoisService.listOpen();

      expect(TournoisRepo.listOpen).toHaveBeenCalled();
      expect(result).toEqual(tournois);
    });
  });

  describe("create", () => {
    it("crée un tournoi", async () => {
      const data = {
        nom: "Nouveau tournoi",
        dateTournoi: "2026-06-01",
        maxEquipesEmployes: 20,
      };

      TournoisRepo.create.mockResolvedValue({ id: 1, ...data });

      const result = await TournoisService.create(data);

      expect(TournoisRepo.create).toHaveBeenCalledWith(data);
      expect(result).toEqual({ id: 1, ...data });
    });
  });

  describe("open", () => {
    it("ouvre un tournoi", async () => {
      TournoisRepo.setOpen.mockResolvedValue(true);

      const result = await TournoisService.open(1);

      expect(TournoisRepo.setOpen).toHaveBeenCalledWith(1, true);
      expect(result).toBe(true);
    });
  });

  describe("close", () => {
    it("ferme un tournoi", async () => {
      TournoisRepo.setOpen.mockResolvedValue(true);

      const result = await TournoisService.close(1);

      expect(TournoisRepo.setOpen).toHaveBeenCalledWith(1, false);
      expect(result).toBe(true);
    });
  });

  describe("update", () => {
    it("met à jour un tournoi", async () => {
      const data = {
        nom: "Tournoi modifié",
        dateTournoi: "2026-07-01",
        maxEquipesEmployes: 24,
      };

      TournoisRepo.update.mockResolvedValue(true);

      const result = await TournoisService.update(5, data);

      expect(TournoisRepo.update).toHaveBeenCalledWith(5, data);
      expect(result).toBe(true);
    });
  });

  describe("delete", () => {
    it("supprime un tournoi", async () => {
      TournoisRepo.deleteById.mockResolvedValue(true);

      const result = await TournoisService.delete(3);

      expect(TournoisRepo.deleteById).toHaveBeenCalledWith(3);
      expect(result).toBe(true);
    });
  });
});