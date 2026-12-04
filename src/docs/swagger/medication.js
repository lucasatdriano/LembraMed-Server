/**
 * @swagger
 * tags:
 *   name: Medications
 *   description: |
 *     Gerenciamento de medicamentos.
 *
 *     **Datas e horários**
 *     - O banco guarda tudo em UTC (instante absoluto).
 *     - Nas respostas, as datas saem em ISO 8601 no horário de Brasília
 *       (America/Sao_Paulo), com offset `-03:00`.
 *       Ex.: `2026-11-27T16:00:00.000-03:00` (mesmo instante de `2026-11-27T19:00:00.000Z`).
 *     - Nas requisições, horários aceitos: `HH:mm` (horário de Brasília),
 *       ISO sem offset (horário de Brasília) ou ISO com `Z`/`-03:00` (instante absoluto).
 *     - Datas de período (`periodstart`/`periodend`) são enviadas como `YYYY-MM-DD`.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Medication:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: ID único do medicamento
 *         name:
 *           type: string
 *           description: Nome do medicamento
 *         hourfirstdose:
 *           type: string
 *           format: date-time
 *           description: Horário da primeira dose (horário de Brasília, offset -03:00)
 *         hournextdose:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Horário da próxima dose (horário de Brasília, offset -03:00)
 *         periodstart:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Início do período (00:00 de Brasília do dia informado)
 *         periodend:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fim do período (23:59:59 de Brasília do dia informado)
 *         status:
 *           type: boolean
 *           description: Indica se o medicamento está ativo (true) ou finalizado (false)
 *         pendingconfirmation:
 *           type: boolean
 *           description: Indica se há uma dose pendente de confirmação
 *         pendinguntil:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Até quando a confirmação pendente vale (offset -03:00)
 *         createdat:
 *           type: string
 *           format: date-time
 *           description: Data de criação do registro
 *         updatedat:
 *           type: string
 *           format: date-time
 *           description: Data da última atualização do registro
 *         doseinterval:
 *           type: object
 *           description: Intervalo de dosagem do medicamento
 *           properties:
 *             id:
 *               type: number
 *             intervalinhours:
 *               type: integer
 *
 *     MedicationHistory:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: ID único do registro
 *         medicationid:
 *           type: string
 *           format: uuid
 *           description: ID do medicamento
 *         taken:
 *           type: boolean
 *           description: Indica se a dose foi tomada (true) ou perdida (false)
 *         takendate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Data/hora real em que o usuário tomou a medicação (offset -03:00)
 *         scheduleddate:
 *           type: string
 *           format: date-time
 *           description: Data/hora programada para a dose ser tomada (offset -03:00)
 *         createdat:
 *           type: string
 *           format: date-time
 *           description: Data de criação do registro
 *
 *
 *     MedicationHistoryListResponse:
 *       type: object
 *       properties:
 *         history:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MedicationHistory'
 *         pagination:
 *           type: object
 *           properties:
 *             currentPage:
 *               type: integer
 *             totalPages:
 *               type: integer
 *             totalRecords:
 *               type: integer
 *
 *     CreateMedicationRequest:
 *       type: object
 *       required:
 *         - name
 *         - hourfirstdose
 *         - periodstart
 *         - periodend
 *         - intervalinhours
 *       properties:
 *         name:
 *           type: string
 *           description: Nome do medicamento
 *         hourfirstdose:
 *           type: string
 *           description: |
 *             Horário da primeira dose, no horário de Brasília. Aceita `HH:mm`
 *             ou ISO 8601 (sem offset = Brasília; com `Z`/`-03:00` = instante absoluto).
 *             A próxima dose (`hournextdose`) é calculada somando o intervalo
 *             até ficar no futuro (ex.: 16:00 às 18h com intervalo de 4h => 20:00;
 *             com intervalo de 24h => 16:00 do dia seguinte).
 *         periodstart:
 *           type: string
 *           format: date
 *           description: Data de início do período (00:00 de Brasília do dia informado)
 *         periodend:
 *           type: string
 *           format: date
 *           description: Data de término do período (23:59 de Brasília do dia informado)
 *         intervalinhours:
 *           type: integer
 *           description: Intervalo de dosagem do medicamento
 *
 *     UpdateMedicationRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Nome do medicamento
 *         hournextdose:
 *           type: string
 *           description: |
 *             Horário da próxima dose, no horário de Brasília. Aceita `HH:mm`
 *             ou ISO 8601 (sem offset = Brasília; com `Z`/`-03:00` = instante absoluto).
 *         periodstart:
 *           type: string
 *           format: date
 *           description: Data de início do período (00:00 de Brasília do dia informado)
 *         periodend:
 *           type: string
 *           format: date
 *           description: Data de término do período (23:59 de Brasília do dia informado)
 *         intervalinhours:
 *           type: integer
 *           description: Intervalo de dosagem do medicamento
 *
 *     MedicationListResponse:
 *       type: object
 *       properties:
 *         medications:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Medication'
 *         pagination:
 *           type: object
 *           properties:
 *             currentPage:
 *               type: integer
 *             totalPages:
 *               type: integer
 *             totalRecords:
 *               type: integer
 */

/**
 * @swagger
 * /medications/search:
 *   get:
 *     summary: Busca medicamentos
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Lista de medicamentos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MedicationListResponse'
 *       404:
 *         description: Nenhum medicamento encontrado
 */

/**
 * @swagger
 * /medications/{medicationid}:
 *   get:
 *     summary: Busca medicamento por ID
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Medicamento encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Medication'
 *       404:
 *         description: Medicamento não encontrado
 */

/**
 * @swagger
 * /medications/{medicationid}/history:
 *   get:
 *     summary: Histórico do medicamento
 *     description: |
 *       Retorna o histórico de doses do medicamento.
 *       - **takendate**: Horário REAL que o usuário tomou (preenchido automaticamente)
 *       - **scheduleddate**: Horário PROGRAMADO para a dose
 *       - **delayMinutes**: Atraso em minutos (calculado)
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Data inicial para filtrar (filtra por scheduleddate)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Data final para filtrar (filtra por scheduleddate)
 *       - in: query
 *         name: doseStatus
 *         schema:
 *           type: string
 *           enum: [taken, missed, all]
 *         description: Filtra por status da dose (taken=tomou, missed=perdeu)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Histórico retornado com dados de horário programado e real
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MedicationHistoryListResponse'
 *       404:
 *         description: Medicamento não encontrado
 */

/**
 * @swagger
 * /medications:
 *   post:
 *     summary: Cria medicamento
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMedicationRequest'
 *     responses:
 *       201:
 *         description: Medicamento criado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Medication'
 *       400:
 *         description: "Erro de validação (ex.: período inválido, horário da primeira dose fora do período, etc.)"
 */

/**
 * @swagger
 * /medications/{medicationid}/pending:
 *   post:
 *     summary: Inicia confirmação de dose
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Dose pendente criada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 pendingUntil:
 *                   type: number
 *                 pendingUntilFormatted:
 *                   type: string
 *                 expiresIn:
 *                   type: string
 *       400:
 *         description: |
 *           Fora da janela de confirmação:
 *           - mais de 15 minutos antes do horário da dose;
 *           - dose perdida (passou da tolerância de 25% do intervalo): a dose é
 *             registrada como perdida, a próxima dose é atualizada e a mensagem
 *             informa o novo horário;
 *           - intervalo mínimo desde a última dose ainda não atingido.
 *       404:
 *         description: Medicamento não encontrado
 */

/**
 * @swagger
 * /medications/{medicationid}/cancel:
 *   post:
 *     summary: Cancela confirmação de dose
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Cancelado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Confirmação cancelada"
 *                 medication:
 *                   $ref: '#/components/schemas/Medication'
 */

/**
 * @swagger
 * /medications/{medicationid}:
 *   put:
 *     summary: Atualiza medicamento
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMedicationRequest'
 *     responses:
 *       200:
 *         description: Medicamento atualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Medication'
 *       404:
 *         description: Medicamento não encontrado
 */

/**
 * @swagger
 * /medications/{medicationid}:
 *   delete:
 *     summary: Remove medicamento
 *     tags: [Medications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: medicationid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Medicamento removido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 */
