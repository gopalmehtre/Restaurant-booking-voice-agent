import Booking from '../models/Booking.js';

export const createBooking = async (req, res) => {
  try {
    const {
      customerName,
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      weatherInfo,
      seatingPreference
    } = req.body;

    if (!customerName || !numberOfGuests || !bookingDate || !bookingTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide customerName, numberOfGuests, bookingDate, and bookingTime'
      });
    }

    const bookingId = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();

    const booking = await Booking.create({
      bookingId,
      customerName,
      numberOfGuests,
      bookingDate: new Date(bookingDate),
      bookingTime,
      cuisinePreference: cuisinePreference || 'No Preference',
      specialRequests: specialRequests || '',
      weatherInfo: weatherInfo || {},
      seatingPreference: seatingPreference || 'no preference',
      status: 'confirmed'
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Create Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};


export const getAllBookings = async (req, res) => {
  try {
    const { status, date, cuisine } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (cuisine) filter.cuisinePreference = cuisine;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.bookingDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const bookings = await Booking.find(filter).sort({ bookingDate: 1, bookingTime: 1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Get Bookings Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};


export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      $or: [
        { _id: req.params.id },
        { bookingId: req.params.id }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Get Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking',
      error: error.message
    });
  }
};


export const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      {
        $or: [
          { _id: req.params.id },
          { bookingId: req.params.id }
        ]
      },
      req.body,
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      data: booking
    });
  } catch (error) {
    console.error('Update Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking',
      error: error.message
    });
  }
};


export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      {
        $or: [
          { _id: req.params.id },
          { bookingId: req.params.id }
        ]
      },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Delete Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};
