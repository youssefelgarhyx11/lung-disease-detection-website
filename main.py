import flask
import cloudinary
import cloudinary.uploader
import keras
from keras_preprocessing import image
import numpy as np
import uuid
import os
import logging

app = flask.Flask(__name__)

logging.basicConfig(level=logging.DEBUG)


# Cloudinary configuration
cloudinary.config( 
    cloud_name = "detlcx9ck", 
    api_key = "215193728236898", 
    api_secret = "i4991-278aSlXYo9sAX9JW5SHu0", # Click 'View API Keys' above to copy your API secret
)

@app.route('/')
def index():
    return flask.render_template('index.html')

@app.route("/prediction", methods=["POST"])
def prediction():
    imgFile = flask.request.files.get('image')
    if imgFile is None:
        return flask.jsonify(error="No image file provided"), 400

    # Validate image format
    if imgFile.filename.split('.')[-1].lower() not in ['jpg', 'jpeg', 'png']:
        return flask.jsonify(error="Unsupported file format. Please upload a JPG or PNG image."), 400

    unique_suffix = str(uuid.uuid4())
    imageName = f"{imgFile.filename.split('.')[0]}_{unique_suffix}.jpg"
    imgFile.save(imageName)

    try:
        upload_result = cloudinary.uploader.upload(imageName, public_id=imageName)
    except Exception as e:
        logging.error(f"Error uploading file to Cloudinary: {str(e)}")
        return flask.jsonify(error=f"Error uploading file to Cloudinary: {str(e)}"), 500

    image_url = upload_result.get('url')

    model_path = r"E:\GP-PROJECT\lung_model.h5"
    if not os.path.exists(model_path):
        return flask.jsonify(error="Model file not found"), 500

    try:
        loaded_model = keras.models.load_model(model_path)
    except Exception as e:
        logging.error(f"Error loading model: {str(e)}")
        return flask.jsonify(error=f"Error loading model: {str(e)}"), 500

    try:
        img = image.load_img(imageName, target_size=(224, 224))
        x = image.img_to_array(img)
        x = np.expand_dims(x, axis=0)
        x = x / 255.0  
    except Exception as e:
        logging.error(f"Error preprocessing image: {str(e)}")
        return flask.jsonify(error=f"Error preprocessing image: {str(e)}"), 500

    try:
        prediction_result = loaded_model.predict(x).argmax(axis=-1)
    except Exception as e:
        logging.error(f"Error making prediction: {str(e)}")
        return flask.jsonify(error=f"Error making prediction: {str(e)}"), 500


    lung_conditions = {
        0: "COVID19",
        1: "NORMAL",
        2: "PNEUMONIA",
        3: "TUBERCOLOSIS",
        4: "CANCER",
    }

    result_label = lung_conditions[prediction_result[0]]  

    # Clean up temporary file
    if os.path.exists(imageName):
        os.remove(imageName)

    return flask.jsonify(result=result_label, image_url=image_url)

if __name__ == "__main__":
    app.run(host="0.0.0.0", debug=True)
