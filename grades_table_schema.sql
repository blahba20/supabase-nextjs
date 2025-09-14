-- Grades table schema for storing manual grade entries
-- This table stores the manually entered grades (recitation, homework, hands-on activities, lab reports)

CREATE TABLE IF NOT EXISTS grades (
    id SERIAL PRIMARY KEY,
    enrollment_id INTEGER NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    grading_period VARCHAR(20) NOT NULL CHECK (grading_period IN ('midterm', 'finals')),
    
    -- Manual grade components (0-100 scale)
    recitation_grade DECIMAL(5,2) DEFAULT NULL CHECK (recitation_grade >= 0 AND recitation_grade <= 100),
    homework_grade DECIMAL(5,2) DEFAULT NULL CHECK (homework_grade >= 0 AND homework_grade <= 100),
    hands_on_grade DECIMAL(5,2) DEFAULT NULL CHECK (hands_on_grade >= 0 AND hands_on_grade <= 100),
    lab_reports_grade DECIMAL(5,2) DEFAULT NULL CHECK (lab_reports_grade >= 0 AND lab_reports_grade <= 100),
    
    -- Computed final grade for the period
    final_grade DECIMAL(5,2) DEFAULT NULL CHECK (final_grade >= 0 AND final_grade <= 100),
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique constraint per enrollment and grading period
    UNIQUE(enrollment_id, grading_period)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_grades_enrollment_id ON grades(enrollment_id);
CREATE INDEX IF NOT EXISTS idx_grades_grading_period ON grades(grading_period);
CREATE INDEX IF NOT EXISTS idx_grades_enrollment_period ON grades(enrollment_id, grading_period);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_grades_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update the updated_at field
CREATE TRIGGER trigger_update_grades_updated_at
    BEFORE UPDATE ON grades
    FOR EACH ROW
    EXECUTE FUNCTION update_grades_updated_at();

-- Function to upsert (insert or update) grade data
CREATE OR REPLACE FUNCTION upsert_grade(
    p_enrollment_id INTEGER,
    p_grading_period VARCHAR(20),
    p_recitation_grade DECIMAL(5,2) DEFAULT NULL,
    p_homework_grade DECIMAL(5,2) DEFAULT NULL,
    p_hands_on_grade DECIMAL(5,2) DEFAULT NULL,
    p_lab_reports_grade DECIMAL(5,2) DEFAULT NULL,
    p_final_grade DECIMAL(5,2) DEFAULT NULL
)
RETURNS grades AS $$
DECLARE
    result grades;
BEGIN
    INSERT INTO grades (
        enrollment_id,
        grading_period,
        recitation_grade,
        homework_grade,
        hands_on_grade,
        lab_reports_grade,
        final_grade
    )
    VALUES (
        p_enrollment_id,
        p_grading_period,
        p_recitation_grade,
        p_homework_grade,
        p_hands_on_grade,
        p_lab_reports_grade,
        p_final_grade
    )
    ON CONFLICT (enrollment_id, grading_period)
    DO UPDATE SET
        recitation_grade = COALESCE(EXCLUDED.recitation_grade, grades.recitation_grade),
        homework_grade = COALESCE(EXCLUDED.homework_grade, grades.homework_grade),
        hands_on_grade = COALESCE(EXCLUDED.hands_on_grade, grades.hands_on_grade),
        lab_reports_grade = COALESCE(EXCLUDED.lab_reports_grade, grades.lab_reports_grade),
        final_grade = COALESCE(EXCLUDED.final_grade, grades.final_grade),
        updated_at = NOW()
    RETURNING * INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get grades for a specific enrollment and period
CREATE OR REPLACE FUNCTION get_grades_by_enrollment_period(
    p_enrollment_id INTEGER,
    p_grading_period VARCHAR(20)
)
RETURNS grades AS $$
DECLARE
    result grades;
BEGIN
    SELECT * INTO result
    FROM grades
    WHERE enrollment_id = p_enrollment_id
    AND grading_period = p_grading_period;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get all grades for a class and period
CREATE OR REPLACE FUNCTION get_class_grades(
    p_class_id INTEGER,
    p_grading_period VARCHAR(20)
)
RETURNS TABLE (
    enrollment_id INTEGER,
    student_id INTEGER,
    student_name VARCHAR,
    recitation_grade DECIMAL(5,2),
    homework_grade DECIMAL(5,2),
    hands_on_grade DECIMAL(5,2),
    lab_reports_grade DECIMAL(5,2),
    final_grade DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        e.id as enrollment_id,
        s.id as student_id,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        g.recitation_grade,
        g.homework_grade,
        g.hands_on_grade,
        g.lab_reports_grade,
        g.final_grade
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    LEFT JOIN grades g ON e.id = g.enrollment_id AND g.grading_period = p_grading_period
    WHERE e.class_id = p_class_id
    ORDER BY s.last_name, s.first_name;
END;
$$ LANGUAGE plpgsql;
