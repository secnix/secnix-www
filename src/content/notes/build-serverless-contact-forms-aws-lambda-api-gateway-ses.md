---
title: "Build Serverless Contact Forms for Amazon S3 Static Websites with AWS Lambda, API Gateway & SES"
description: "Step-by-step guide to retiring stateful web servers in favour of an event-driven static website backed by AWS Lambda, Amazon API Gateway, and Amazon SES."
pubDate: "2019-02-02"
cat: "web"
tag: "Web & Edge"
author: "Tony Clemmey"
readingTime: "7 min read"
archived: true
heroImage: "/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-wp.png"
---

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-wp.png)

### How to build a serverless contact form on an Amazon S3 static website with AWS Lambda, Amazon API Gateway, and Amazon SES.

This simple tutorial shows the basic steps to build a serverless contact form on an Amazon S3 static website. It includes a front-end HTML contact form using Bootstrap CSS and a serverless backend for the HTML contact form using an AWS Lambda function. The Amazon API Gateway HTTPS-based endpoint and Amazon’s Simple Email Service (SES) is the magic sauce.

After following these steps, you’ll have a modest knowledge using Amazon’s AWS Cloud Platform and its services -- AWS Lambda, Amazon API Gateway, and Amazon SES. You can build fast, low-cost serverless contact forms for your Amazon S3 static hosted sites without needing to manage any servers.

### Let’s get started with how to build a serverless contact form!

#### Tutorial Overview

1. Setup **Amazon Simple Email Service (SES)** for sending email
 2. Create **IAM role** (AWS Lambda execution role) to allow access to AWS resources
 3. Create **AWS Lambda** function to run the serverless contact form code telling AWS SES to send email
 4. Create **Amazon API Gateway** endpoint for POST method which will trigger AWS Lambda function
 5. Build & deploy **HTML contact form**

#### Tutorial Prerequisites

1. Amazon AWS Account ([Create Account](https://aws.amazon.com))
 2. Amazon S3 Bucket Configured ([Creating A Bucket](https://docs.aws.amazon.com/AmazonS3/latest/gsg/CreatingABucket.html))
 3. Amazon CloudFront Distribution Configured - to serve HTTPS requests ([Configure CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.html#GettingStartedCreateDistribution))
 4. Google ReCaptcha Site Key ([Get A Key](https://www.google.com/recaptcha/))

*Important Note: Amazon API Gateway currently only supports HTTPS APIs*

### STEP 1) Setup Amazon Simple Email Service (SES)

To send emails via AWS SES, you first need to verify an email address which will be used to send the emails. Follow the steps to setup an email address with Amazon’s cloud-based email sending service. Navigate to SES in the AWS Console.

1a. Under SES Home > Identity Management > Click Email Addresses

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-1-1024x511.jpg)

1b. Click the Verify a New Email Address
 1c. Enter the email address you would like to use.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-2-1024x391.jpg)

1d. Click Verify This Email Address
 1e. Check your inbox for a verification email (Amazon Web Services - Email Address Verification Request)
 1f. Click the link in the email to confirm your email address.

### STEP 2 ) Create IAM role (AWS Lambda execution role) to allow access to AWS resources

The IAM role (AWS Lambda execution role) you now create will be associated with the AWS Lambda function covered in the next step. The permissions you grant the IAM role will determine what AWS resources the AWS Lamba function has access to. Follow the steps to create the role and attach the policy giving access to the AWS SES. Navigate to IAM in the AWS Console.

2a. Click Create Role

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-3-1024x469.jpg)

2b. Select type > AWS service. Select service > Lambda. Click Next.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-4-1024x343.jpg)

2c. Click Create Policy

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-5-1024x313.jpg)

2d. Click JSON tab and replace the existing code with the code below:

```
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "Stmt1504526549000",
            "Effect": "Allow",
            "Action": [
                "ses:SendEmail"
            ],
            "Resource": [
                "*"
            ]
        }
    ]
}
```

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-6-1024x531.jpg)

2e. Click Review Policy
 2f. Enter a name and click Create Policy

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-7-1024x491.jpg)

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-8.jpg)

2g. Close policy window.
 2h. Click the refresh button to ensure the policy you just created is found. Search policy name and ensure its ticked before you click Next.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-9-1024x284.jpg)

2i. Skip the optional tags section and click Next. Enter a Role name and check to ensure the policy is attached before you click Create Role.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-10-1024x520.jpg)

### STEP 3) Create AWS Lambda function to run the serverless contact form code telling AWS SES to send email

3a. Navigate to Lambda from the AWS Console and click  Create Function

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-11.jpg)

3b. Select Blueprints, then enter “hello” in the search bar. Select the hello-world nodejs Blueprint (NodeJS 8.10) and click Configure

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-12-1024x660.jpg)

3c. Enter a name for the function. Under Role select “Choose an existing role” and then select the role we previously created in Step 2. Click Create Function

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-13-1024x431.jpg)

3d. Under the Function code section select “Edit code inline” and replace the existing code in index.js with the code below and click Save. (Change ‘mail@example.com’ and ‘example.com’ to your own addresses)

```
var AWS = require('aws-sdk');
var ses = new AWS.SES();
 
var RECEIVER = 'mail@example.com';
var SENDER = 'mail@example.com';

var response = {
 "isBase64Encoded": false,
 "headers": { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'example.com'},
 "statusCode": 200,
 "body": "{\"result\": \"Success.\"}"
 };

exports.handler = function (event, context) {
    console.log('Received event:', event);
    sendEmail(event, function (err, data) {
        context.done(err, null);
    });
};
 
function sendEmail (event, done) {
    var params = {
        Destination: {
            ToAddresses: [
                RECEIVER
            ]
        },
        Message: {
            Body: {
                Text: {
                    Data: 'name: ' + event.name + '\nphone: ' + event.phone + '\nemail: ' + event.email + '\ndesc: ' + event.desc,
                    Charset: 'UTF-8'
                }
            },
            Subject: {
                Data: 'Website Mail Form: ' + event.name,
                Charset: 'UTF-8'
            }
        },
        Source: SENDER
    };
    ses.sendEmail(params, done);
}
```

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-15-1024x681.jpg)

### STEP 4) Create Amazon API Gateway endpoint for POST method which will trigger AWS Lambda function

4a. Navigate to API Gateway from the AWS Console and click Create API
 4b. Enter a name for the API and click Create API

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-16.jpg)

4c. Select the new API, click on the “actions” button dropdown, and select Create Resource

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-17.jpg)

4d. Enter a name and path for the new resource. Tick to Enable API Gateway CORS and click Create Resource

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-18-1024x375.jpg)

4e. Click on the “actions” button dropdown again, and select Deploy API
 4f. Under the “Deployment stage” dropdown select “new stage” and enter a name for the stage. Click Deploy

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-19.jpg)

4g. Select the API “Resources”, select the new resource created in 4d and click on the “actions” button dropdown again, and select Create Method
 4h. Select the Methods dropdown under the resource and choose POST and click the tick.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-20.jpg)

4i. Choose Lambda Function as integration type and in the Lambda Function input, type and search for the Lamdba Function created in Step 3. Click Save

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-21-1024x423.jpg)

4j. Now grab your Restful API URL from the “stages” tab which we will use for the HTML contact form.

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-aws-serverless-contact-form-22-1024x282.jpg)

### Step 5) Build & deploy HTML contact form

5a. Copy and insert the code below into your S3 static website’s HTML contact page. Make sure you have the necessary styles and scripts in the <head> section to load Bootstrap and Google ReCaptcha.

```
<form id="contact-form" method="post">
 <div class="form-group">
  <h4>Name:</h4>
  <input type="text" id="name-input" placeholder="Name..." class="form-control" />
 </div>
 <div class="form-group">
  <h4>Phone:</h4>
  <input type="phone" id="phone-input" placeholder="Phone..." class="form-control" />
 </div>
 <div class="form-group">
  <h4>Email:</h4>
  <input type="email" id="email-input" placeholder="Email..." class="form-control" />
 </div>
 <div class="form-group">
  <h4>Message:</h4>
  <textarea id="description-input" rows="3" placeholder="Message…" class="form-control" ></textarea>
 </div>
 <div class="g-recaptcha" data-sitekey="YOUR_GOOGLE_RECAPTCHA_KEY" class="form-control"></div>
 <button type="submit" onClick="submitToAPI(event)" class="btn btn-primary">Submit</button>
</form>
```

5b. You should now have something that looks like this.
 

![aws serverless HTML contact form](/images/notes/build-serverless-contact-forms-for-amazon-s3-static-websites-with-aws-lambda-amazon-api-gateway-and-amazon-ses-aws-console-html-bootstrap-contact-form-1024x591.png)

5c. Add the JQuery code below to your

 section for the contact form, submit function and form field validation. (Change URL to your API URL)

```
function submitToAPI(e) {
       e.preventDefault();
       var URL = "https://xxxxxxxx.execute-api.us-east-1.amazonaws.com/01/contact";

            var Namere = /[A-Za-z]{1}[A-Za-z]/;
            if (!Namere.test($("#name-input").val())) {
                         alert ("Name can not less than 2 char");
                return;
            }
            var mobilere = /[0-9]{10}/;
            if (!mobilere.test($("#phone-input").val())) {
                alert ("Please enter valid mobile number");
                return;
            }
            if ($("#email-input").val()=="") {
                alert ("Please enter your email id");
                return;
            }
```

### Conclusion

Using the AWS Console, we’ve shown how to build a serverless contact form for a static site homed on Amazon S3 with AWS Lambda, Amazon API Gateway, and Amazon SES. We finish with a fully functional serverless front-end HTML contact form (using default Bootstrap CSS) for our website. You can now use contact forms with increased speed, lower cost and remove managing servers.

### References

AWS Architecture Blog - [Link](https://aws.amazon.com/blogs/architecture/create-dynamic-contact-forms-for-s3-static-websites-using-aws-lambda-amazon-api-gateway-and-amazon-ses/)
