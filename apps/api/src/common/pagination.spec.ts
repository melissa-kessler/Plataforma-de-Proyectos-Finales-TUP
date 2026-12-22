import type { PaginationDto } from './dto/pagination.dto';
import { paginate } from './pagination';

describe('paginate', () => {
  const dto = (page: number, limit: number) =>
    ({ page, limit }) as PaginationDto;

  it('debería estar definido', () => {
    expect(paginate).toBeDefined();
  });

  it('debería devolver los datos y metadatos de la primera página', () => {
    const result = paginate(['a', 'b'], 5, dto(1, 2));

    expect(result).toEqual({
      data: ['a', 'b'],
      meta: {
        total: 5,
        page: 1,
        limit: 2,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: false,
      },
    });
  });

  it('debería tener página siguiente y anterior en una página intermedia', () => {
    const { meta } = paginate(['c', 'd'], 5, dto(2, 2));

    expect(meta.hasNextPage).toEqual(true);
    expect(meta.hasPreviousPage).toEqual(true);
  });

  it('no debería tener página siguiente en la última página', () => {
    const { meta } = paginate(['e'], 5, dto(3, 2));

    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(true);
  });

  it('no debería agregar una página extra cuando el total es múltiplo del límite', () => {
    const { meta } = paginate(['c', 'd'], 4, dto(2, 2));

    expect(meta.totalPages).toEqual(2);
    expect(meta.hasNextPage).toEqual(false);
  });

  it('debería devolver cero páginas cuando no hay resultados', () => {
    const { meta } = paginate([], 0, dto(1, 10));

    expect(meta.totalPages).toEqual(0);
    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(false);
  });

  it('no debería tener página anterior cuando no hay resultados en una página posterior', () => {
    const { meta } = paginate([], 0, dto(3, 10));

    expect(meta.hasPreviousPage).toEqual(false);
  });

  it('debería tener página anterior cuando la página está fuera de rango', () => {
    const { meta } = paginate([], 5, dto(10, 2));

    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(true);
  });
});