/**
 * /new-surgery.html page.
 */
define(['jquery',
    'opflow/model/new-surgery',
    'opflow/model/surgery',
    'opflow/model/room',
    'opflow/model/cards',
    'opflow/model/specialty',
    'moment',
    'datepicker',
    'handlebars',
    'text!opflow/view/new-surgery/app-content-header.html'],
    function ($, newSurgery, surgery, room, card, specialty, moment, datepicker, hbr, template) {

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            //these are stored values for REX
            var providerId = 1;
            var locationId = 1;
            var specialtyId;
            var bundleId;
            //Disable surgeonName until Speciality has been chosen
            $('#surgeonName').attr('disabled', 'disabled');
            $('#Bundle').attr('disabled', 'disabled');

            //Disable Default Card/Flow/Room until bundle is called
            $('#defaultCard').attr('disabled', 'disabled');
            $('#defaultFlow').attr('disabled', 'disabled');
            $('#defaultRoom').attr('disabled', 'disabled');

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            //Load list of specialtys on initialization
            initAPIcall();
            getRoomList();

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeader);

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Specialty').change(function () {

                //Enable DropDowns
                $('#surgeonName').removeAttr('disabled');
                $('#Bundle').removeAttr('disabled');

                specialtyId = $('#Specialty').val();
                APIcall('loadBundle', specialtyId);
                APIcall('loadSurgeon', specialtyId);
            });

            $('#surgeonName').change(function () {
                bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);
            });

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Bundle').change(function () {

                ////Enable Default Card/Flow/Room
                //$('#defaultCard').removeAttr('disabled');
                //$('#defaultFlow').removeAttr('disabled');
                //$('#defaultRoom').removeAttr('disabled');

                bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);

            });

            //If you leave the CPT Code(s) section OR press enter inside of it, call API
            $('#CPTCodes').focusout(function () {
                APIcall('loadDefaultCardFlowRoomFromCPT', specialtyId);
            });

            $('#CPTCodes').on("keypress", function (e) {
                if (e.keyCode == 13) {
                    APIcall('loadDefaultCardFlowRoomFromCPT', specialtyId);
                }
            });

            //Three Buttons on the bottom of the New Surgery Page
            $('#savedone-button').click(function () {
                saveDoneButtonClicked();
            });
            $('#savenew-button').click(function () {
                saveButtonClicked();

            });
            $('#discard-button').click(function () {
                window.history.back();
            });

        }

        function initAPIcall(providerId, locationId) {
            specialty.get(
                function (data) {
                    PopulateSpecialtyDropDown(data);
                }
            );
        }

        function getRoomList() {

            room.get(null, null, function (data) {
                PopulateRoomDropDown(data);
            });
        }


        function CardFlowRoomAPIcall(bundleId, userId) {
            if (bundleId == null) {
                $('#defaultCard').val('');
                $('#defaultFlow').val('');
                $('#defaultRoom').val('');

                return;
            }

            card.getBundleDefault(bundleId, userId,
                function (data) {
                    $('#defaultCard').val(data.CardDescription);
                    $('#defaultFlow').val(data.FlowDescription);
                    $('#defaultRoom').val(data.RoomDescription);
                });
        }

        function APIcall(option, specialtyId) {
            //debugger;
            var url = '';
            switch (option) {
                case 'loadBundle':
                    specialty.loadBundle(
                        specialtyId,
                        function (data) {
                            PopulateOtherFields(data, option);
                        }
                    );
                    break;
                case 'loadSurgeon':
                    specialty.getSurgeonBySpecialty(
                        specialtyId,
                        function (data) {
                            PopulateOtherFields(data, option);
                        }
                    );
                    break;
                case 'loadDefaultCardFlowRoomFromCPT':
                    //Grab value from CPT code box for API call
                    var cptCode = $('#CPTCodes').val();
                    specialty.loadDefaults(
                        cptCode,
                        function (data) {
                            PopulateOtherFields(data, option);
                        }
                    );
                    break;
                default:
                    url = '';
                    console.log("An error has occured");
                    break;
            }
        }

        function PopulateSpecialtyDropDown(data) {
            $.each(data, function (i, item) {
                $('#Specialty').append($('<option>', {
                    value: item.SpecialtyID,
                    text: item.SpecialtyDescription
                }));
            });
        }

        function PopulateOtherFields(data, option) {
            switch (option) {

                case 'loadSurgeon':
                    $('#surgeonName').empty();
                    $.each(data, function (i, item) {
                        $('#surgeonName').append($('<option>', {
                            value: item.UserID,
                            text: item.LastName
                        }));
                    });
                    break;
                case 'loadBundle':
                    $('#Bundle').empty();
                    $.each(data, function (i, item) {
                        $('#Bundle').append($('<option>', {
                            value: item.BundleID,
                            text: item.BundleDescription
                        }));
                    });
                    //Grab the bundle value, and call DefaultCardFlowRoom
                    this.bundleId = $('#Bundle').val();
                    this.userId = $('#surgeonName').val();
                    CardFlowRoomAPIcall(this.bundleId, this.userId);
                    break;

                case 'loadDefaultCardFlowRoomFromCPT':
                    //Grab the Specialty ID to figure out which Array is needed (Do we need to do this?)
                    $('#defaultCard').val(data.CardDescription);
                    $('#defaultFlow').val(data.FlowDescription);
                    $('#defaultRoom').val(data.RoomDescription);
                    break;
                default:
                    break;
            }
        }

        function PopulateRoomDropDown(data) {
            $.each(data, function (i, item) {
                $('#roomList').append($('<option>', {
                    value: item.RoomID,
                    text: item.RoomDescription
                }));
            });
        }

        //POST MESSAGES BELOW, MUST GO IN ORDER OF PATIENT_ID, CASE_ID, POST TO DB
        function saveDoneButtonClicked() {

            surgery.newSurgery(
                '',                        //caseNbr (string)
                $('#patientID').val(),                      //ptAcctNbr (string)
                $('#dateOfBirth').val() + ' 00:00:00.000Z', //ptDOB (dateTime) "03/12/2018 22:14:34.303Z"
                $('#initials').val(),                       //PtInitials (string)
                $('#gender').val(),                         //ptGender (string)
                $('#fname').val(),                          //ptFirstName (string)
                $('#lname').val(),                          //ptLastName (string)
                $('#bmi').val(),                            //PtBMI (int)
                $('#Specialty').val(),                      //specialtyID (int)
                $('#surgeonName').val(),                    //surgeonUserID (string)
                $('#roomList').val(),                       //roomID (int)
                $('#Bundle').val(),                         //BundleID (int)
                $('#CPTCodes').val(),                       //CptCode (string)
                $('#dateofsurgery').val() + ' ' + $('#timeofsurgery').val() + ':00.000Z', //scheduleDate (dateTime) "03/05/2018 22:14:34.303Z"
                function (data) {       //Success callback
                    var surgeryId = data;
                    window.location.href = "/surgery.html?surgeryId=" + surgeryId; //Go to new surgery page for done button
                });
        }

        function saveNewButtonClicked() {

            surgery.newSurgery(
                '',                        //caseNbr (string)
                $('#patientID').val(),                      //ptAcctNbr (string)
                $('#dateOfBirth').val() + ' 00:00:00.000Z', //ptDOB (dateTime) "03/12/2018 22:14:34.303Z"
                $('#initials').val(),                       //PtInitials (string)
                $('#gender').val(),                         //ptGender (string)
                $('#fname').val(),                          //ptFirstName (string)
                $('#lname').val(),                          //ptLastName (string)
                $('#bmi').val(),                            //PtBMI (int)
                $('#Specialty').val(),                      //specialtyID (int)
                $('#surgeonName').val(),                    //surgeonUserID (string)
                $('#roomList').val(),                       //roomID (int)
                $('#Bundle').val(),                         //BundleID (int)
                $('#CPTCodes').val(),                       //CptCode (string)
                $('#dateofsurgery').val() + ' ' + $('#timeofsurgery').val() + ':00.000Z', //scheduleDate (dateTime) "03/12/2018 22:14:34.303Z"
                function () {       //Success callback
                    location.reload(true);
                });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });