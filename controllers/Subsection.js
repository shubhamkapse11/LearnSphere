const SubSection = require("../models/SubSection");
const Section = require("../models/Section");
const { uploadImageToCloudinary } = require("../utils/imageUploader");

//create SubSection

exports.createSubSection = async (req, res) => {
    try{
            //fecth data from Req body
            const {sectionId, title, timeDuration, description} = req.body;
            //extract file/video
            const video  = req.files.videoFile;
            //validation
            if(!sectionId || !title || !timeDuration || !description || !video) {
                return res.status(400).json({
                    success:false,
                    message:'All fields are required',
                });
            }
            //upload video to cloudinary
            const uploadDetails = await uploadImageToCloudinary(video, process.env.FOLDER_NAME);
            //create a sub-section
            const subSectionDetails = await SubSection.create({
                title:title,
                timeDuration:timeDuration,
                description:description,
                videoUrl:uploadDetails.secure_url,
            })
            //update section with this sub section ObjectId
            const updatedSection = await Section.findByIdAndUpdate({_id:sectionId},
                                                        {$push:{
                                                            subSection:subSectionDetails._id,
                                                        }},
                                                        {new:true});
            //HW: log updated section here, after adding populate query
            //return response
            return res.status(200).json({
                success:true,
                message:'Sub Section Created Successfully',
                updatedSection,
            });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Internal Server Error",
            error:error.message,
        })
    }
};

//HW: updateSubSection

exports.updateSubSection = async (req, res) => {
    try {
        const {subSectionId, title, timeDuration, description} = req.body;

        if(!subSectionId) {
            return res.status(400).json({
                success:false,
                message:'Sub Section ID is required',
            });
        }

        const subSection = await SubSection.findById(subSectionId);
        if(!subSection) {
            return res.status(404).json({
                success:false,
                message:'Sub Section not found',
            });
        }

        if(title !== undefined) subSection.title = title;
        if(timeDuration !== undefined) subSection.timeDuration = timeDuration;
        if(description !== undefined) subSection.description = description;

        if(req.files && req.files.videoFile) {
            const uploadDetails = await uploadImageToCloudinary(
                req.files.videoFile,
                process.env.FOLDER_NAME
            );
            subSection.videoUrl = uploadDetails.secure_url;
        }

        await subSection.save();

        return res.status(200).json({
            success:true,
            message:'Sub Section Updated Successfully',
            subSection,
        });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Unable to update Sub Section, please try again",
            error:error.message,
        });
    }
};

//HW:deleteSubSection

exports.deleteSubSection = async (req, res) => {
    try {
        const subSectionId = req.params.subSectionId || req.body.subSectionId;

        if(!subSectionId) {
            return res.status(400).json({
                success:false,
                message:'Sub Section ID is required',
            });
        }

        const subSection = await SubSection.findById(subSectionId);
        if(!subSection) {
            return res.status(404).json({
                success:false,
                message:'Sub Section not found',
            });
        }

        await SubSection.findByIdAndDelete(subSectionId);
        await Section.updateMany(
            {subSection: subSectionId},
            {$pull:{subSection:subSectionId}}
        );

        return res.status(200).json({
            success:true,
            message:"Sub Section Deleted Successfully",
        });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Unable to delete Sub Section, please try again",
            error:error.message,
        });
    }
};
