import Listing from "./../models/listing.model";

export async function deleteListing(req, res) {
  try {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.status(200).json();
  } catch (error) {
    console.error("Error in getMessages:", error.message);
    res.status(500).json({ message: "Failed to delete Listing" });
  }
}
