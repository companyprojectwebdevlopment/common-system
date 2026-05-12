const service = require("./organization.service");

// CREATE
exports.createOrganization = async (req, res) => {
  try {
    const { name, platform, sub_platform } = req.body;

    const code = await service.createOrganization({
      name,
      platform,
      sub_platform,
      admin_id: req.user.id,
    });

    res.json({
      success: true,
      message: "Organization created",
      code,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

// JOIN
exports.joinOrganization = async (req, res) => {
  try {
    const { code } = req.body;

    const org = await service.joinOrganization({
      userId: req.user.id,
      code,
    });

    res.json({
      success: true,
      message: "Joined successfully",
      organization: org.name,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};