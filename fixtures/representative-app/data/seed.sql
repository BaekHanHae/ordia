BEGIN;
INSERT INTO tracks (id, name) VALUES
    (1, 'Operations'),
    (2, 'Quality assurance');

INSERT INTO lessons (id, track_id, title, room, objective) VALUES
    (1, 1, 'Shift handovers', 'Studio A',
     'Prepare a shift handover that names the next action and its owner.'),
    (2, 2, 'Intake checks', 'Studio B',
     'Inspect an incoming work order and document the checks needed before release.');

INSERT INTO reviewers (id, name) VALUES (11, 'Ari Bell'), (12, 'Kit Vale');
INSERT INTO attempts (id, lesson_id, reviewer_id, owner_id, score) VALUES
    (101, 1, 11, 81, 86),
    (102, 1, 12, 82, 93),
    (103, 2, 11, 82, 91);
COMMIT;
