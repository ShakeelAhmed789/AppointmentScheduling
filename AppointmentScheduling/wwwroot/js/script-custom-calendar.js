var routeURL = location.protocol + "//" + location.host;

var calendar;
document.addEventListener('DOMContentLoaded', function () {

    $("#appointmentDate").kendoDateTimePicker({
        value: new Date(),
        dateInput: false
    });
    // var calendar;

    var calendarEl = document.getElementById('calendar');

    if (calendarEl) {

        /*var*/ calendar = new FullCalendar.Calendar(calendarEl, {

            timeZone: 'local',

            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },

            selectable: true,
            editable: false,

            select: function (selectionInfo) {
                onShowModal(selectionInfo, null);
            },

            //
            eventDisplay: 'block',
            events: function (fetchInfo, successCallback, failureCallback) {
                $.ajax({
                    url: routeURL + '/api/Appointment/GetCalendarData?doctorId=' + $("#doctorId").val(),
                    type: 'GET',
                    dataType: 'JSON',
                    success: function (response) {
                        var events = [];
                        if (response.status === 1) {
                            $.each(response.dataenum, function (i, data) {
                                events.push({
                                    title: data.title,
                                    description: data.description,
                                    start: data.startDate,
                                    end: data.endDate,
                                    backgroundColor: data.isDoctorApproved ? "#28a745" : "#dc3545",
                                    borderColor: "#162466",
                                    textColor: "white",
                                    id: data.id
                                });
                            })
                        }
                        successCallback(events);
                    },
                    error: function (xhr) {
                        $.notify("Error", "error");

                    }
                });
            },

            eventClick: function (info) {
                getEventDetailsByEventId(info.event);
            }

        });

        calendar.render();
    }

});

function onShowModal(obj, isEventDetail) {

    console.log("onShowModal called");
    console.log(obj);


    if (isEventDetail !== null) {

        $("#title").val(obj.title);
        $("#description").val(obj.description);

        //$("#appointmentDate").val(obj.startDate);
        //$("#appointmentDate").data("kendoDateTimePicker").val(obj.startDate);
        $("#appointmentDate").data("kendoDateTimePicker").value(new Date(obj.startDate));



        $("#duration").val(obj.duration);
        $("#doctorId").val(obj.doctorId);
        $("#patientId").val(obj.patientId);
        $("#id").val(obj.id);

        // $("#lblPatientName").html(obj.patientName);

        // $("#lblDoctorName").html(obj.doctorName);

        //console.log(obj);

        $("#lblPatientName").text(obj.patientName);
        $("#lblDoctorName").text(obj.doctorName);
      //  $("#lblStatus").text(obj.status);

        if (obj.isDoctorApproved) {
             $("#lblStatus").html('Approved');
        }
        else {
             $("#lblStatus").html('Pending');
        }


    }
    else
    {
        $("#appointmentDate").val(obj.startStr + " " + new moment().format("hh:mm A"));
        // $("#appointmentDate")
        //     .data("kendoDateTimePicker")
        //     .value(new Date());
        $("#id").val(0);
    }


    var modal = new bootstrap.Modal(
        document.getElementById('appointmentInput')
    );

    modal.show();
}

function onCloseModal() {

    var modalElement = document.getElementById("appointmentInput");

    var modal = bootstrap.Modal.getInstance(modalElement);

    if (modal) {
        // $("#apointmentForm")[0].reset();
        // $("#id").val(0);
        // $("#title").val('');
        // $("#description").val('');
        // $("#appointmentDate").val(''); 

        modal.hide();
    }
}

function onSubmitForm() {
    if (checkValidation()) {

        var requestData = {

            Id: parseInt($("#id").val()) || 0,

            Title: $("#title").val(),

            Description: $("#description").val(),

            // StartDate: $("#appointmentDate")
            //     .data("kendoDateTimePicker")
            //     .value(),


            StartDate: $("#appointmentDate")
                .data("kendoDateTimePicker")
                .value()
                ?.toISOString(),

            Duration: $("#duration").val(),

            DoctorId: $("#doctorId").val(),

            PatientId: $("#patientId").val()
        };




        console.log(requestData);

        $.ajax({

            url: routeURL + '/api/Appointment/SaveCalendarData',

            type: 'POST',

            data: JSON.stringify(requestData),

            contentType: 'application/json; charset=utf-8',

            dataType: 'json',

            success: function (response) {

                console.log(response);

                if (response.status === 1 || response.status === 2) {
                    calendar.refetchEvents();
                    $.notify(response.message, "success");
                    onCloseModal();
                }
                else {
                    console.log(response.message);
                    alert(response.message);
                    $.notify(response.message, "error");
                }
            },

            // success: function (response) {

            //     if (response.status === 1 || response.status === 2) {

            //         $.notify(response.message, "success");

            //         onCloseModal();

            //     }
            //     else {

            //         $.notify(response.message, "error");
            //     }
            // },

            // error: function (xhr) {

            //     console.log(xhr);

            //     $.notify("Something went wrong", "error");
            // }

            error: function (xhr) {

                console.log(xhr);

                console.log("Status:", xhr.status);

                console.log("Response:", xhr.responseText);

                alert(xhr.responseText);

                $.notify("Something went wrong", "error");
            }


        });
    }


}

function checkValidation() {

    var isValid = true;
    if ($("#title").val() === undefined || $("#title").val() === "") {
        isValid = false;
        $("#title").addClass('error');
    }
    else
    {
        $("#title").removeClass('error');
    }

    if ($("#appointmentDate").val() === undefined || $("#appointmentDate").val() === "") {
        isValid = false;
        $("#appointmentDate").addClass('error');
    }
    else {
        $("#appointmentDate").removeClass('error');
    }

    return isValid;

}

function getEventDetailsByEventId(info) {

    $.ajax({
        url: routeURL + '/api/Appointment/GetCalendarDataById/' + info.id,
        type: 'GET',
        dataType: 'JSON',
        success: function (response) {

            if (response.status === 1 && response.dataenum !== undefined) {
                onShowModal(response.dataenum, true);
            }

            //successCallback(events);
        },
        error: function (xhr) {
            $.notify("Error", "error");

        }
    });

}

function onDoctorChange()
{
    calendar.refetchEvents();

}



//console.log(response.dataenum);



















// var routeURL = location.protocol + "//" + location.host;

// document.addEventListener('DOMContentLoaded', function () {

//     $("#appointmentDate").kendoDateTimePicker({
//             value: new Date(),
//             dateInput: false
//     });


//     var calendarEl = document.getElementById('calendar');

//     if (calendarEl) {

//         var calendar = new FullCalendar.Calendar(calendarEl, {

//             timeZone: 'local',

//             headerToolbar: {
//                 left: 'prev,next today',
//                 center: 'title',
//                 right: 'dayGridMonth,timeGridWeek,timeGridDay'
//             },

//             selectable: true,
//             editable: false,

//             select: function (selectionInfo) {

//                 onShowModal(selectionInfo, null);

//             }

//         });

//         calendar.render();
//     }

// });

// function onShowModal(obj, isEventDetail) {

//     var modal = new bootstrap.Modal(
//         document.getElementById('appointmentInput')
//     );

//     modal.show();
// }

// function onCloseModal() {

//     $("#appointmentInput").modal("hide");
// }

// function onSubmitForm() {
//     var requestData = {
//         Id: parseInt($("#id").val()),
//         Title: $("#title").val(),
//         Description: $("#description").val(),
//         StartDate: $("#appointmentDate").val(),
//         Duration: $("#duration").val(),
//         DoctorId: $("#doctorId").val(),
//         PatientId: $("#patientId").val(),
//     };

//     $.ajax({
//         url: routeURL + '/api/Appointment/SaveCalendarData',
//         type: 'POST',
//         data: JSON.stringify(requestData),
//         contentType: 'application/json',
//         success: function (response) {
//             if (response.status === 1 || response.status === 2) {
//                 $.notify(response.message, "success");
//                 onCloseModal();
//             }
//             else {
//                 $.notify(response.message, "error");
//             }
//         },
//         error: function (xhr) {
//             console.log(xhr);
//             $.notify("Something went wrong", "error");
//         }
//     });


// }






















// document.addEventListener('DOMContentLoaded', function () {

//     var calendarEl = document.getElementById('calendar');

//     if (calendarEl) {

//         var calendar = new FullCalendar.Calendar(calendarEl, {
//             timeZone: 'local',

//             headerToolbar: {
//                 left: 'prev,next today',
//                 center: 'title',
//                 right: 'dayGridMonth,timeGridWeek,timeGridDay'
//             },

//             selectable: true,
//             editable: false

//         });

//         calendar.render();
//     }

// });












// $(document).ready(function () {
//     InitializeCalendar();
// });

// function InitializeCalendar() {

//     try {
//         $('#calendar').fullCalendar({
//             timezone: false,
//             header: {

//                 left: 'prev,next today',
//                 center: 'title',
//                 right: 'month,agendaWeek,agendaDay'
//             },
//             selectable: true,
//             editable: false,
// select: function(event) {
//     onShowModal(event, null);
// }


//         });
//     }
//     catch (e)
//     {
//         alert(e);
//     }
// }


// function onShowModal(obj, isEventDetail) {
//     $("#appointmentInput").modal("show");
// }
