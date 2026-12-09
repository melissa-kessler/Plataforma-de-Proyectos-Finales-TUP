import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DecideReviewDto, ReviewDecision } from './decide-review.dto';

/** Convierte un objeto común en DTO y devuelve los campos con error. */
const errorsFor = async (body: Record<string, unknown>) => {
  const dto = plainToInstance(DecideReviewDto, body);
  const errors = await validate(dto);
  return errors.map((e) => e.property);
};

describe('DecideReviewDto', () => {
  it.each(Object.values(ReviewDecision))(
    'deberia aceptar la decision %s con comentario',
    async (decision) => {
      const errors = await errorsFor({ decision, comment: 'Muy buen trabajo' });
      expect(errors).toEqual([]);
    },
  );

  it('deberia rechazar una decision invalida', async () => {
    const errors = await errorsFor({ decision: 'aprobado', comment: 'Ok' });
    expect(errors).toEqual(['decision']);
  });

  it('deberia rechazar pending como decision', async () => {
    const errors = await errorsFor({ decision: 'pending', comment: 'Ok' });
    expect(errors).toEqual(['decision']);
  });

  it('deberia permitir aprobar sin comentario', async () => {
    const errors = await errorsFor({ decision: ReviewDecision.APPROVED });
    expect(errors).toEqual([]);
  });

  it('deberia exigir el comentario para observar', async () => {
    const errors = await errorsFor({ decision: ReviewDecision.OBSERVED });
    expect(errors).toEqual(['comment']);
  });

  it('deberia rechazar un comentario con solo espacios', async () => {
    const errors = await errorsFor({
      decision: ReviewDecision.OBSERVED,
      comment: '    ',
    });
    expect(errors).toEqual(['comment']);
  });

  it('deberia rechazar un comentario de mas de 2000 caracteres', async () => {
    const errors = await errorsFor({
      decision: ReviewDecision.REJECTED,
      comment: 'a'.repeat(2001),
    });
    expect(errors).toEqual(['comment']);
  });
});