const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({
    storage: multer.memoryStorage()
});


// ===============================
// ANALYZE RESUME
// ===============================

app.post("/api/analyze", upload.single("resume"), async (req, res) => {

    try {

        // Check resume
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a resume PDF"
            });
        }


        // ===============================
        // EXTRACT PDF TEXT
        // ===============================

        const parser = new PDFParse({
            data: req.file.buffer
        });

        const pdfData = await parser.getText();

        const resumeText = pdfData.text || "";

        const jobDescription =
            req.body.jobDescription || "";

        await parser.destroy();


        // ===============================
        // LOWERCASE TEXT
        // ===============================

        const resumeLower =
            resumeText.toLowerCase();

        const jobLower =
            jobDescription.toLowerCase();


        // ===============================
        // SKILLS LIST
        // ===============================

        const skills = [
            "java",
            "python",
            "c",
            "javascript",
            "html",
            "css",
            "react",
            "node.js",
            "express.js",
            "mongodb",
            "sql",
            "git",
            "github",
            "rest api",
            "typescript",
            "angular",
            "spring",
            "spring boot",
            "mysql",
            "postgresql",
            "docker",
            "aws",
            "machine learning",
            "data structures",
            "algorithms"
        ];


        // ===============================
        // FIND MATCHED / MISSING SKILLS
        // ===============================

        const matchedSkills = [];
        const missingSkills = [];


        skills.forEach((skill) => {

            const skillRegex =
                new RegExp(
                    "\\b" +
                    skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
                    "\\b",
                    "i"
                );


            // Only analyze skills mentioned
            // in the job description

            if (skillRegex.test(jobLower)) {

                if (skillRegex.test(resumeLower)) {

                    matchedSkills.push(skill);

                } else {

                    missingSkills.push(skill);

                }

            }

        });


        // ===============================
        // ATS SCORE
        // ===============================

        const totalSkills =
            matchedSkills.length +
            missingSkills.length;


        let atsScore = 0;


        if (totalSkills > 0) {

            atsScore = Math.round(
                (matchedSkills.length /
                    totalSkills) *
                100
            );

        } else {

            atsScore = 0;

        }


        // ===============================
        // KEYWORD SCORE
        // ===============================

        let keywordScore = 0;


        if (totalSkills > 0) {

            keywordScore = Math.round(
                (matchedSkills.length /
                    totalSkills) *
                100
            );

        }


        // ===============================
        // EXPERIENCE SCORE
        // ===============================

        let experienceScore = 50;


        const experienceKeywords = [
            "experience",
            "years",
            "internship",
            "intern",
            "developer",
            "engineer",
            "project",
            "work experience"
        ];


        let experienceMatches = 0;


        experienceKeywords.forEach((keyword) => {

            if (resumeLower.includes(keyword)) {
                experienceMatches++;
            }

        });


        if (experienceMatches >= 5) {

            experienceScore = 100;

        } else if (experienceMatches >= 3) {

            experienceScore = 85;

        } else if (experienceMatches >= 1) {

            experienceScore = 70;

        } else {

            experienceScore = 40;

        }


        // ===============================
        // EDUCATION SCORE
        // ===============================

        let educationScore = 50;


        const educationKeywords = [
            "education",
            "degree",
            "bachelor",
            "master",
            "b.tech",
            "btech",
            "m.tech",
            "mtech",
            "computer science",
            "university",
            "college"
        ];


        let educationMatches = 0;


        educationKeywords.forEach((keyword) => {

            if (resumeLower.includes(keyword)) {
                educationMatches++;
            }

        });


        if (educationMatches >= 4) {

            educationScore = 100;

        } else if (educationMatches >= 2) {

            educationScore = 85;

        } else if (educationMatches >= 1) {

            educationScore = 70;

        } else {

            educationScore = 40;

        }


        // ===============================
        // FORMATTING SCORE
        // ===============================

        let formattingScore = 50;


        const formattingKeywords = [
            "email",
            "phone",
            "linkedin",
            "github",
            "skills",
            "education",
            "experience",
            "projects"
        ];


        let formattingMatches = 0;


        formattingKeywords.forEach((keyword) => {

            if (resumeLower.includes(keyword)) {
                formattingMatches++;
            }

        });


        if (formattingMatches >= 7) {

            formattingScore = 100;

        } else if (formattingMatches >= 5) {

            formattingScore = 90;

        } else if (formattingMatches >= 3) {

            formattingScore = 75;

        } else {

            formattingScore = 50;

        }


        // ===============================
        // OVERALL DETAILED SCORE
        // ===============================

        const detailedScore = Math.round(

            (keywordScore * 0.50) +

            (experienceScore * 0.15) +

            (educationScore * 0.15) +

            (formattingScore * 0.20)

        );


        // ===============================
        // SUGGESTIONS
        // ===============================

        const suggestions =
            missingSkills.map((skill) => skill);


        // ===============================
        // RESPONSE
        // ===============================

        res.json({

            message:
                "Resume analyzed successfully",

            // Existing score
            atsScore: atsScore,

            // Detailed score
            detailedScore: detailedScore,

            // Detailed categories
            analysis: {

                skillsScore: keywordScore,

                keywordScore: keywordScore,

                experienceScore: experienceScore,

                educationScore: educationScore,

                formattingScore: formattingScore

            },

            matchedSkills:
                matchedSkills,

            missingSkills:
                missingSkills,

            suggestions:
                suggestions,

            resumeText:
                resumeText,

            jobDescription:
                jobDescription

        });


    } catch (error) {

        console.error(
            "Error:",
            error
        );


        res.status(500).json({

            message:
                "Error processing resume",

            error:
                error.message

        });

    }

});


// ===============================
// START SERVER
// ===============================

app.listen(5000, () => {

    console.log(
        "Backend running on http://localhost:5000"
    );

});